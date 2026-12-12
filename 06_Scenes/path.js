export const seconds=7.5, fps=24, lakeLevel=-.61;
export const road=x=>.005*(x-10)*(x-10);
export const tangent=x=>.01*(x-10);
const arc=x=>{ const u=tangent(x);return 50*(u*Math.sqrt(1+u*u)+Math.asinh(u)) };
export function motion(t) {
 const s=2.95*t+.055*t*t; let x=s-2;
 for(let i=0;i<3;i++)x-=(arc(x)-arc(-2)-s)/Math.hypot(1,tangent(x));
 return {s,x,z:road(x),heading:-Math.atan(tangent(x)),spin:-s/.42,phase:-s/.42*3/7};
}
