// Continuation of the cycleway beyond the camera. u is distance along the original tangent.
export const curve=u=>-.0024*Math.max(0,u-250)**2;
export const turn=u=>Math.atan(.0048*Math.max(0,u-250));
export const hill=(u,w)=>{
 const d=Math.hypot((u-299)/55,(w-36)/29);
 return 13.7*Math.exp(-(((u-259)/29)**2+((w-86)/15)**2))+12.6*Math.exp(-Math.pow(Math.max(0,d-.365)*2.51,2))-.14
}
