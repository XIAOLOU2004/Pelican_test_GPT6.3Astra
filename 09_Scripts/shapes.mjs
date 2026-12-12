import * as T from '../vendor/three.module.js';
export const v=(...a)=>new T.Vector3(...a), tau=Math.PI*2, Y=v(0,1,0);
let s=0;
export function seed(k){s=k}
export function r(a=0,b=1){s=Math.imul(1664525,s)+1013904223>>>0;return a+(b-a)*s/4294967296}
export function choose(array){return array[Math.floor(r()*array.length)]}
export function part(parent,name){
 const g=new T.Group();g.name=name;g.userData.pivot=true;parent.add(g);return g
}
const palette=new Map();
export function mat(hex,double=false){
 const key=hex+'-'+double;
 if(!palette.has(key))palette.set(key,new T.MeshStandardMaterial({color:hex,roughness:.94,side:double?2:0}));
 return palette.get(key)
}
export function put(g,geometry,tint,center){
 const o=new T.Mesh(geometry,typeof tint==='object'?tint:mat(tint));if(center)o.position.copy(center);g.add(o);return o
}
const ball=new T.IcosahedronGeometry(1,1),cube=new T.BoxGeometry(),mini=new T.IcosahedronGeometry(1,0);
export function blob(g,p,a,b,c,col,small=false){const o=put(g,small?mini:ball,col,p);o.scale.set(a,b,c);return o}
export function box(g,p,a,b,c,col){const o=put(g,cube,col,p);o.scale.set(a,b,c);return o}
export function limb(g,from,to,a,b,col,k=7){
 const dir=to.clone().sub(from),len=dir.length();
 const o=put(g,new T.CylinderGeometry(b,a,len,k,1,true),col,from.clone().lerp(to,.5));
 o.quaternion.setFromUnitVectors(Y,dir.normalize());return o;
}
export function painter(g,name,double=true){
 const P=[],C=[],I=[];
 function point(p,h){
  P.push(...p);const c=h.isColor?h:new T.Color(h);C.push(c.r,c.g,c.b);return P.length/3-1
 }
 function grid(u,v,fn,reverse=false){
  const start=P.length/3;
  for(let j=0;j<=v;j++)for(let i=0;i<=u;i++){
   const k=point(...fn(i/u,j/v,i,j));
   if(i&&j){const a=k-u-2,b=a+1,c=k-1;
    I.push(...(reverse?[a,c,b,b,c,k]:[a,b,c,b,k,c]))
   }
  }return start
 }
 function end(){
  const t=new T.BufferGeometry();t.setAttribute('position',new T.Float32BufferAttribute(P,3));t.setAttribute('color',new T.Float32BufferAttribute(C,3));t.setIndex(I);t.computeVertexNormals();
  const o=put(g,t,mat(0xffffff,double));o.name=name;return o;
 }
 return {point,grid,end,I}
}
