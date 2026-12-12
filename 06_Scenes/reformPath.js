import {motion,seconds} from './path.js';
// Tangent-aligned metre offsets along the bank and over the rice plots.
const start=motion(7*seconds).s;
export function station(u,h=0,w=0){
 const p=motion((Math.sqrt(2.95**2+.22*(start+u))-2.95)/.11);
 return [p.x+w*Math.sin(p.heading),h,p.z+w*Math.cos(p.heading),p.heading]
}
