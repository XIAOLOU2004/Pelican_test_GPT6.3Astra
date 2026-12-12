import * as T from '../vendor/three.module.js';
import {v,part,put,painter,tau} from './shapes.mjs';
export {v,part,tau};
export const color=x=>x.isColor?x:new T.Color(x);
export const {sin,cos,PI,pow}=Math;
export const mix=(a,b,t)=>color(a).clone().lerp(color(b),t);
export function dot(group,c,x,y,z,rx,ry,rz,angle=0,steps=16,m=.05,rough=.63){
 const o=put(group,new T.SphereGeometry(1,steps,Math.max(Math.floor(steps*.66),6)),new T.MeshStandardMaterial({color:c,metalness:m,roughness:rough}),v(x,y,z));
 o.scale.set(rx,ry,rz);o.rotation.z=angle;return o
}
export function line(g,c,pts,r=.007,steps=16,k=6){
 const curve=new T.CatmullRomCurve3(pts.map(p=>v(...p)));
 return put(g,new T.TubeGeometry(curve,steps,r,k,false),new T.MeshStandardMaterial({color:c,roughness:.54}))
}
export function fit(rows,t){
 const n=rows.length-1,f=Math.min(n-1e-7,Math.max(t,0)*n),j=Math.floor(f),k=f-j;
 return rows[j].map((b,i)=>{
  const a=rows[Math.max(0,j-1)][i],c=rows[j+1][i],d=rows[Math.min(n,j+2)][i];
  return b+.5*k*(c-a+k*(2*a-5*b+4*c-d+k*(3*b-a-3*c+d)));
 })
}
export function surface(group,nu,nv,fn,reverse=false){
 const brush=painter(group,'Silk',true);brush.grid(nu,nv,(u,t)=>fn(tau*u,t),reverse);
 const o=brush.end(),n=o.geometry.attributes.normal;
 for(let j=0;j<=nv;j++){
  let a=j*(nu+1),b=a+nu;
  const dir=v().fromBufferAttribute(n,a).add(v().fromBufferAttribute(n,b)).normalize();
  n.setXYZ(a,...dir);n.setXYZ(b,...dir)
 }
 return o;
}
export function lathe(g,rows,c,nu=32,nv=22){
 return surface(g,nu,nv,(a,t)=>{
  const [y,x,rx,rz]=fit(rows,t);
  return [v(x+cos(a)*rx,y,sin(a)*rz),typeof c==='function'?c(a,t):c]
 },true)
}
export function quill(g,points,width,thickness,normal,c1,c2){
 const curve=new T.CatmullRomCurve3(points.map(p=>v(...p)));
 surface(g,8,8,(a,t)=>{
  const q=curve.getPoint(t),f=curve.getTangent(t),d=f.clone().cross(v(...normal)).normalize(),n=d.clone().cross(f);
  const w=pow(Math.max(.004,sin(PI*t)),.65)*(.92+.18*t);
  return [q.addScaledVector(d,cos(a)*width*w).addScaledVector(n,sin(a)*thickness*w),mix(c1,c2,t)]
 })
}
