import * as T from '../vendor/three.module.js';
import {buildReformHead} from './reformHead.mjs';
import {part,v,painter,put,tau} from './shapes.mjs';
// Cotton work cap over a cropped nape and temples. Keep the registered facial surface.
export function buildCoopHead(){
 const root=buildReformHead();root.name='TravelerHead';
 for(const s of ['L','R'])root.getObjectByName('ReformEye'+s).name='Eye'+s;
 const hair=root.getObjectByName('SweptHair');
 hair.traverse(o=>{if(!o.isMesh)return;
  const a=o.geometry.attributes.position;
  for(let i=0;i<a.count;i++)if(a.getY(i)>.042){
   a.setY(i,.042+(.157-.042)*Math.tanh((a.getY(i)-.042)/.134));
  }
  o.geometry.computeVertexNormals()
 });
 const g=part(root,'WorkCap'),p=painter(g,'Cotton');
 const {cos,sin,PI,pow,sqrt}=Math,C=n=>new T.Color(n);
 const ring=(u,t)=>{
  const a=t*tau,m=cos(a),n=sin(a),k=.059+.03*m;
  const bands=[[0,.959,0x203649],[.004,1,0x324c60],[.035,1.008,0x324556],[.041,1.013,0x7092a0],[.046,1.024,0x344957],[.057,1.106,0x46647a],[.091,1.084,0x476274],[.134,.966,0x4c697c],[.145,.911,0x365568],[.15,.869,0x657b88],[.154,.84,0x59788a],[.164,.3,0x628294],[.164,0,0x577588]];
  const [h,r,col]=bands[u],f=r+.008*sin(8*a)*sin(PI*u/12);
  return [v(-.014+.193*f*m,k+h-.022*m*u/12,.169*f*n),C(col).multiplyScalar(.947+.047*cos(36*a)+.042*cos(6*a))]
 };
 p.grid(86,12,(u,t,i,j)=>ring(j,u),true);
 p.grid(56,8,(u,t,i,j)=>{
  const a=(u-.5)*2.39,m=cos(a),n=sin(a),d=pow(sin(PI*u),.73);
  return [v(-.015+.168*m+t*.112*d,.083+.031*m-.051*t*d-.012*n*n,.152*n*(1+t*.39*d)),j===7?0x8ba2a9:j===8?0x253a47:0x344c59]
 },false);
 p.grid(56,1,(u,t)=>{
  const a=(u-.5)*2.39,m=cos(a),n=sin(a),d=pow(sin(PI*u),.73);
  return [v(-.015+.168*m+.112*d,.083+.031*m-.051*d-.012*n*n-.009*t,.152*n*(1+.39*d)),0x1b3444]
 });
 p.end();
 for(const s of [-1,1])put(g,new T.SphereGeometry(.008,12,7),0x263745,v(.051,.089,s*.161));
 return root
}
