import * as T from '../vendor/three.module.js';
import {station} from './modernPath.js';
import {curve,turn,hill} from './bend.js';
import {lakeLevel as L} from './path.js';
import {contact,groundMaterial} from './optics.js';
const {PI,sin,cos}=Math;
const get=(g,n)=>{const o=g.getObjectByName(n);if(!o)throw Error(n);return o};
const align=(o,u,w,h=0,a=0,k=1)=>{
 const [x,y,z,r]=station(u,h,w);o.position.set(x,y,z);o.rotation.y=r+a;o.scale.setScalar(k);return o
};
export async function mountRiver({scene,shade,camera,cut,loader,populate,plant,shared}){
 const [city,monument,life,park,cliff,canal,bridge,woods,floor,boats,birds]=await Promise.all(
  ['modernCity','cleanTower','modernLife','lotusPark','feilai','canal','firstBridge','woodland','southBank','reformBoat','riverBird']
  .map(async name=>(await loader.loadAsync(new URL('../05_Environments/'+name+'.glb',import.meta.url).href)).scene));
 // Dappled patches break up the distant canopy even when the leaf geometry is subpixel.
 woods.traverse(m=>{
  if(!m.isMesh)return;
  m.material=m.material.clone();
  m.material.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 leaf;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nleaf=position;');
   s.fragmentShader='varying vec3 leaf;\nfloat dapple(vec2 p){vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 k=dot(a,vec2(1.,109.))+vec4(0.,1.,109.,110.);vec4 h=fract(sin(k)*4824.47);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n vec2 q=leaf.xy+leaf.z*vec2(.7,.73);float n=dapple(q*4.)*.39+dapple(q*8.6)*.38+dapple(q*19.)*.23;diffuseColor.rgb*=.5+1.07*smoothstep(.21,.78,n);diffuseColor.rgb+=vec3(.081,.078,.018)*smoothstep(.61,.81,n);');
  }
 });
 const out=get(scene,'湖滨新色'),base=new T.Group();base.name='滨水慢行道';scene.add(base);
 const stops=['西湖','飞来峰','拱宸桥','城市阳台','奥体中心','月轮山'].map(name=>{
  const g=new T.Group();scene.add(g);g.name=name;return g
 });
 let group=base;
 function prop(src,name,u=0,w=0,h=0,a=0,k=1,shadow=false){
  const o=get(src,name).clone();
  o.traverse(m=>{if(m.isMesh){m.receiveShadow=true;m.castShadow=shadow}});
  group.add(o);return align(o,u,w,h,a,k)
 }
 function batch(src,key,poses,cast=false){
  const groups=new Map();
  for(const [u,w,h=0,k=1,yaw=0] of poses){
   const [x,y,z,a]=station(u,h,w),b=Math.floor(u/40);
   if(!groups.has(b))groups.set(b,[]);
   groups.get(b).push([x,y,z,k,a+yaw])
  }
  for(const a of groups.values())populate(group,get(src,key),a,cast)
 }
 const plants={getObjectByName:plant};
 const seq=(start,end,d,fn)=>Array.from({length:Math.floor((end-start)/d)+1},(_,i)=>fn(start+d*i,i));
 let seed=888;
 const rand=(x,y)=>{seed=Math.imul(seed,1664525)+1013904223>>>0;return x+(y-x)*seed/4294967296};
 function wood(poses,near=false,cast=false){
  if(group===stops[5]){
   for(const [u,w,h,k] of poses){
    if(w>27||u>278||u<194)continue;
    const patch=shade.clone();
    patch.material=contact();patch.material.polygonOffset=true;patch.material.polygonOffsetFactor=-1;
    align(patch,u-.57*k,w+.781*k,hill(u,w)+.043,-.762);
    patch.scale.set(4.349*k,1,2.134*k);group.add(patch)
   }
  }
  for(const [j,name] of (near?['Camphor','Laurel','Tallow']:['WoodA','WoodB','WoodC']).entries())
   batch(woods,name,poses.filter((_,i)=>i%3===j),cast)
 }
 function grove(a,b,w0,w1,delta=2,range=[.52,1.27]){
  wood(seq(a,b,delta,u=>[u,rand(w0,w1),-.36,rand(...range),u]))
 }
 const flock=[0,1,2].map(()=>prop(birds,'LittleEgret'));
 const stage=prop(floor,'Greenway');stage.position.set(0,0,0);stage.rotation.y=0;
 stage.traverse(m=>{if(m.isMesh)m.material=groundMaterial(m.material)});
 const mountains=prop(floor,'Horizon');
 batch(life,'CyclePath',seq(-171,402,3,u=>[u,curve(u),0,1.009/Math.cos(turn(u)),turn(u)]));
 for(const s of [-1,1]){
  const end=s>0?155:397;
  batch(life,'RiverRail',seq(-171,end,3,u=>[u,s*3.77+curve(u),0,1.001/Math.cos(turn(u)),turn(u)]),true);
  batch(plants,'Thicket',seq(-3,273,.55,u=>[u,s*(s<0?5.6:5.93)+curve(u),0,rand(.41,.735),u]).filter(([u])=>sin(.23*u+s)>.28));
  batch(shared,'Wildflowers',seq(-3,277,.8,u=>[u,s*(s<0?5.08:5.415)+curve(u),0,rand(.54,.78),u]).filter(([u])=>sin(.23*u+s)>.42))
 }
 batch(life,'ShareBike',[11,12,14,16.6,22,33,34,85,87,122,123.54,193,196].map(u=>[u,-4.684,.01,.91,-.87]),true);
 for(const [id,u,w,a] of [['Selfie',12.4,2.52,PI],['Backpacker',14.11,2.77,PI+.35],['Backpacker',20.5,3.044,PI-.23],['Selfie',29,2.43,-.4],['Selfie',64,2.79,.31],['Backpacker',66,2.93,.74],['Selfie',96,2.6,1.25],['Backpacker',97,2.51,.6],['Backpacker',116,2.8,-.8],['Selfie',162,-3.3,.5],['Selfie',203,-2.63,PI+.19],['Backpacker',209,-2.83,PI+.7],['Backpacker',238,3.215,.12]])prop(life,id,u,w,0,a,1,true);
 group=stops[0];
 prop(floor,'Meadow',16,-5.804,0,PI);
 prop(city,'Cafe',13,-15.8,.012,0,1.05);
 prop(city,'Commercial',37.4,-16,-.008,0,.942);
 prop(city,'Apartment',58,-30,-.11,0,.691);
 prop(city,'CityBlock',34,-36,-.3,.07,.939);
 prop(city,'Tower',13,-34,-.05,.27,.889);
 wood([-21,-10,4,20,48,58].map(u=>[u,-7.2,0,1.03,u]),true,true);
 const pads=seq(-9,59,.191,u=>[u,rand(6.511,10.15),L+.047,rand(.579,1.1),u*1.45]);
 batch(plants,'Pad',pads);batch(plants,'Bloom',pads.filter(()=>rand(0,1)<.19).map(([u,w])=>[u,w,L,.874,u]));
 prop(floor,'Meadow',25,67);grove(-29,83,69,81,1.73);
 const barge=prop(life,'ElectricBarge',22,12,L,0,.864);
 prop(life,'ElectricBarge',-7,32,L,PI,.736);
 group=stops[1];
 prop(floor,'ForestFloor',51,9.343,-.12);
 prop(cliff,'FeilaiCliff',49.25,11.13,-.1,PI,.928,true);
 prop(cliff,'LigongPagoda',72.095,10.495,-.115,PI+.23,1.14,true);
 for(const s of [22,31,48])grove(-4,105,s,s+7,1.67,[1.124,2.534]);
 wood([22,26,28,29,69,76,80,84].map(u=>[u,rand(10.4,12.5),-.142,rand(.86,1.36),u]),true,true);
 batch(plants,'Thicket',seq(14,94,.61,u=>[u,9.531,-.27,rand(.52,1.33),u]));
 batch(plants,'Willow',[[31,9.699,-.09,.911],[77,10,-.1,.879]],true);
 group=stops[2];
 for(const key of ['GongchenBridge','CanalWest','CanalEast']){
  const quay=prop(canal,key,84.8,29.715,L,PI-.198,.449);
  if(key==='GongchenBridge')continue;
  for(const side of [-1,1])for(let j=0;j<3;j++){
   const tree=get(woods,['WoodB','WoodC','WoodA'][j]).clone();
   tree.position.set((key==='CanalEast'?1:-1)*37.23,2.264,side*(8.1+13*j));tree.rotation.y=side*j;
   tree.scale.setScalar(.883);quay.add(tree)
  }
 }
 prop(floor,'Meadow',87,58);grove(22,160,60,70,1.94);
 const launch=prop(boats,'MotorLaunch',85,13,L,PI,.496);
 batch(plants,'Willow',[[63,13,-.27,1],[103,16,-.27,1.21],[113,14,-.32,.94]],true);
 group=stops[3];
 prop(city,'Skyline',117,30.52,-.02,PI,.779);
 prop(floor,'StonePlaza',117,27.111);
 prop(floor,'Meadow',117,-6.15,0,PI);
 for(const u of [39,195])prop(city,'CityBlock',u,59,-.07,PI,.824);
 grove(31,205,28.11,30.1,2.2,[.175,.371]);
 batch(life,'RiverLamp',[92,107,130,152].map(u=>[u,3.53,0,.86]),true);
 const ferry=prop(life,'ElectricBarge',101,13,L,.022,.565);
 group=stops[4];
 prop(floor,'StonePlaza',152,-22.104,0,PI);
 prop(floor,'Meadow',152,6.02);
 prop(park,'BigLotus',167,-50.33,0,.198,.717);
 const small=prop(park,'LittleLotus',125.2,-61.281,0,-.21,.949);
 const petals=Array.from({length:8},(_,i)=>get(small,'Iris0'+(1+i)));
 for(const u of [76,119,175,216])prop(city,'CityBlock',u,-102,-.28,.291,.716);
 for(const [u,w,h] of [[85,-72,1.14],[93,-68,1.35],[110,-89,.85],[215,-69,1.17],[201,-76,1.07]])prop(city,'Tower',u,w,-.187,.327,h);
 grove(52,233,-22.377,-23.851,1.35,[.215,.456]);grove(56,229,-89,-92,2.903,[.686,1.046]);
 grove(177,250,20.623,26.41,2.27,[.611,1.112]);
 for(const u of [188,227])prop(city,'CityBlock',u,39,-.198,PI,.688);
 const tender=prop(boats,'MotorLaunch',192,-17.337,L,PI,.607);
 const bankRows=seq(65,224,4.1,u=>[u,rand(-27.977,-30.33),-.088,rand(.367,.678),u]).filter(([u])=>u<153||u>190);
 wood(bankRows);grove(194,245,-43,-69,2.12,[.47,1.026]);
 grove(65,108,-33,-58,2.12,[.47,1.026]);
 for(const u of [88,103,189,204,217])prop(city,'Commercial',u,-68,-.12,0,.545);
 group=stops[5];
 prop(monument,'LiuhePagoda',299,36,12.48,-2.25,.591);
 const grovePos=seq(196,380,1.13,u=>{
  const w=rand(9.5,65);return [u,w,hill(u,w)-.18,rand(.651,1.26),u]
 }).filter(([u,w])=>Math.hypot(u-299,w-36)>19.5&&(Math.abs(u-252)>6||w>50));
 wood(grovePos.filter(([u,w])=>u>248 || w>31));
 wood(grovePos.filter(([u,w])=>u<=248 && w<=31 && w>=13 && u%3>1.33),true);

 wood(seq(225,344,3.26,u=>[u,rand(12.32,16.41)+curve(u),-.284,rand(.755,1.291),u]).filter(([u])=>u>=251&&Math.abs(u-252)>7));
 wood([214,226,238,264,279].map((u,i)=>[u,8.17+sin(u),-.121,rand(.763,1.065),u]),true,true);
 batch(plants,'Thicket',seq(171,304,.52,u=>[u,6.576+curve(u),-.146,rand(.609,1.161),u]));
 batch(shared,'Wildflowers',seq(177,276,.781,u=>[u,6.171+curve(u),-.066,rand(.757,1.273),u]));
 batch(life,'RiverLamp',[188,214,236,266,288,310].map(u=>[u,-3.493+curve(u),0,.921,turn(u)]),true);
 batch(plants,'Willow',[[218,-5.619,-.01,.72],[241,-5.211,-.01,.76],[271,-5.34+curve(271),-.02,.956]],true);
 wood(seq(211,307,1.81,u=>{const w=rand(68,82);return [u,w,hill(u,w)-.25,rand(1.063,1.84),u]}));
 wood(seq(257,304,1.75,u=>{const w=rand(13,28);return [u,w,hill(u,w)-.11,rand(.48,.844),u]}));
 wood(seq(251,315,1.35,u=>{const w=rand(32,61);return [u,w,hill(u,w)-.25,rand(.52,1.156),u]}).filter(([u,w])=>Math.hypot(u-299,w-36)>17));
 const shadeTrees=seq(219,274,2.342,u=>[u,rand(9.33,26.431),-.112,rand(.572,.915),u]).filter(([u])=>Math.abs(u-252)>5.1);
 wood(shadeTrees.filter(([u])=>u>232));
 const frame=align(new T.Group(),252,-16.51,L,PI*.526,.418);
 group.add(frame);
 function part(id,x=0,y=0,z=0){
  const o=get(bridge,id).clone();o.position.set(x,y,z);frame.add(o);return o
 }
 for(let i=0;i<16;i++)part('FirstSpan',67*i);
 part('NorthApproach');part('NorthRamp');
 const train=part('Train',0,11.5);
 const cars=seq(-3,14,1,(i,k)=>{
  const sign=k%2?1:-1,o=part(['BridgeCar','BridgeCarBlue','BridgeCarRed'][k%3],0,22.7,sign*1.525);
  o.rotation.y=sign===1?0:PI;return {o,sign,offset:i*21.37}
 });
 const motion=(t)=>{
  align(barge,24.11+2.49*t,15.88+.77*cos(t*.813),L+.044*sin(1.938*t),.173*sin(.716*t),.864);
  align(launch,97.3-3.91*(t-7),13.62,L+.031*cos(t*3),PI+.113,.488);
  align(ferry,115.2+4.15*(t-11),17.88,L+.027*sin(t*2),.073,.564);
  for(const [j,bird] of flock.entries()){
   const f=t-16.119;
   bird.visible=t>13.5;
   align(bird,152.8+18.81*f-2.227*j,-8.47-1.427*j-.428*f,1.26+.518*j+.202*sin(t*3)+2.85*T.MathUtils.smootherstep(t,16.3,18.76),.07,1.209-.081*j);
   const a=9.717*t+.982*j;
   for(const [side,inner,outer] of [[1,'GreatWing','GreatTip'],[-1,'NearWing','NearTip']]){
    get(bird,inner).rotation.x=-side*(.238+.671*cos(a));get(bird,inner).rotation.z=.16*sin(a+.391);
    get(bird,outer).rotation.x=-side*(-.218+.448*cos(a-.91));get(bird,outer).rotation.y=side*.18*sin(a)
   }
  }
  align(tender,174.77-4.46*(t-14),-15.542,L+.044*sin(2.173*t),PI-.062,.423);
  for(const ship of [barge,launch,ferry,tender]){ship.rotation.x=.016*cos(t*2.05);ship.rotation.z=.006*sin(t*1.877)}
  for(const petal of petals)petal.rotation.y=.25*PI*T.MathUtils.smootherstep(t,13.782,15.592);
  train.position.x=14.02+(t-17)*25.761;
  for(const {o,sign,offset} of cars)o.position.x=offset+(t-18)*sign*17.538;
  align(mountains,9.55*t+.055*t*t,0,-1.161,.25,.975);
 };
 // Match the same rider, camera and spoke phase across two live backgrounds.
 const cuts=[[1.015,.605],[3.434,.5],[6.619,.555],[10.113,.531],[12.934,.662],[16.997,.891]];
 return (t,render)=>{
  motion(t);
  function show(n,pass,f){
   out.visible=n<0;base.visible=n>=0;cut.value=n<0?2:-2;
   stops.forEach((g,j)=>{g.visible=n===j});
   render(pass,f)
  }
  let n=-1;
  for(const [m,r] of cuts){
   if(t<m-r)break;
   if(t<m+r){const fade=(t-m+r)/(2*r);show(n,1,fade);show(n+1,2,fade);return}
   n++
  }
  show(n,0,0)
 }
}
