import * as T from '../vendor/three.module.js';

export const legFit={hx:-.119,hy:1.413,z:.224,l1:.505,l2:.57,ax:-.059,ay:.128};
const {hx,hy,z,l1,l2,ax,ay}=legFit;
const {sin,cos,acos,atan2,hypot,tan}=Math;

// The trousers are authored straight down from the hip. A circular bend
// connects both segments tangentially. Cross-sections on the inside of the
// knee compress while the outer ones stretch. No per-frame geometry rebuild.
function cloth(upper){
  const buffers=[];
  upper.traverse(mesh=>{
    if(!mesh.isMesh)return;
    const geo=mesh.geometry=mesh.geometry.clone();
    const {position,normal}=geo.attributes;
    position.setUsage(T.DynamicDrawUsage);normal.setUsage(T.DynamicDrawUsage);
    geo.boundingSphere=new T.Sphere(new T.Vector3(.12,-.29,0),.74);
    buffers.push({p:position.array.slice(),n:normal.array.slice(),position,normal});
  });
  return (a,b)=>{
    const sa=sin(a),ca=cos(a),sb=sin(b),cb=cos(b);
    const h=.178, angle=a-b,r=h/tan(angle*.5);
    const X=l1*sa,Y=-l1*ca;
    const cx=X-h*sa-r*ca,cy=Y+h*ca-r*sa;
    for(const {p,n,position,normal} of buffers){
      const out=position.array,nor=normal.array;
      for(let i=0;i<p.length;i+=3){
        const x=p[i],d=-p[i+1]-l1;
        let c,s;
        if(d<=-h||d>=h){
          c=d<0?ca:cb;s=d<0?sa:sb;
          out[i]=X+d*s+x*c;out[i+1]=Y-d*c+x*s;
        }else{
          const t=a-angle*(d+h)/(2*h);
          c=cos(t);s=sin(t);
          out[i]=cx+(r+x)*c;out[i+1]=cy+(r+x)*s;
        }
        nor[i]=n[i]*c-n[i+1]*s;nor[i+1]=n[i]*s+n[i+1]*c;
      }
      position.needsUpdate=normal.needsUpdate=true;
    }
  };
}

export function setupLegs(glb){
  const legs=[1,-1].map(sign=>{
    const get=name=>glb.getObjectByName(name+(sign>0?'R':'L'));
    const upper=get('Breeches'),shin=get('Puttee'),boot=get('Boot');
    if(!upper||!shin||!boot)throw Error('骑行装缺少运动节点');
    return {upper,shin,boot,sign,bend:cloth(upper)};
  });
  const safeAcos=x=>acos(T.MathUtils.clamp(x,-1,1));
  const lifts=new Float32Array(2);
  function update(phase,bob=0){
    for(const {upper,shin,boot,sign:s,bend} of legs){
      const px=.02+s*.19*cos(phase),py=.43+s*.19*sin(phase)+.016;
      const dx=px+ax-hx,dy=py+ay-hy-bob,d=hypot(dx,dy);
      const dir=atan2(dx,-dy);
      const a=dir+safeAcos((d*d+l1*l1-l2*l2)/(2*d*l1));
      const b=dir-safeAcos((d*d+l2*l2-l1*l1)/(2*d*l2));
      lifts[s>0?0:1]=T.MathUtils.smoothstep(a,.33,1.22);
      upper.position.set(hx,hy+bob,s*z);bend(a,b);
      shin.position.set(px+ax,py+ay,s*z);shin.rotation.z=b;
      boot.position.set(px,py,s*z);
    }
    return lifts;
  }
  update(0);
  return update;
}
