import {motion,seconds} from './path.js';
// Tangent-aligned metre offsets along the bank and over the rice plots.
const start=motion(6*seconds).s;
export function station(u,h=0,w=0){
 const p=motion((Math.sqrt(2.95**2+.22*(start+u))-2.95)/.11);
 return [p.x+w*Math.sin(p.heading),h,p.z+w*Math.cos(p.heading),p.heading]
}

const smooth=(x,a,b)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
export const inlet=u=>smooth(u,18,26)*(1-smooth(u,39,46));
export const edge=u=>1.594+11.427*inlet(u)+.126*Math.sin(.852*u);
export const fieldY=(u,w)=>-.038+.022*Math.sin(u*.53+w*.48)+.028*Math.cos(u*.252-w*.42)+Math.max(w-14,0)*.0245;
