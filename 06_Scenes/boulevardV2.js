import {station} from './reformPath.js';
import {groundMaterial,contact} from './optics.js';
import * as T from '../vendor/three.module.js';
import {road,lakeLevel as L} from './path.js';
import {wovenWipe} from './yuanWharf.js';
const V=(...q)=>new T.Vector3(...q),{sin,cos,PI,abs}=Math,smooth=T.MathUtils.smootherstep;
const named=(g,k)=>{const a=g.getObjectByName(k);if(!a)throw Error(k+' 缺失');return a};
export async function changeDyes(vehicle,loader){
 const dye=[];
 vehicle.updateMatrixWorld(true);
 await Promise.all(['legs','robe'].map(async key=>{
  const alt=(await loader.loadAsync(new URL('../04_Clothing/Reform/'+key+'.glb',import.meta.url).href)).scene;
  const root=alt.children[0];
  root.traverse(o=>{
   if(!o.isMesh)return;
   const target=o.name.startsWith('mesh_')?named(vehicle,o.parent.name).children[o.parent.children.indexOf(o)]:named(vehicle,o.name);
   if(!target?.isMesh)throw Error('衣片 '+o.parent.name+' / '+o.name);
   const clr=target.geometry.attributes.color,dyed=o.geometry.attributes.color;
   if(clr.count!==dyed.count||clr.itemSize!==4)throw Error('衣装几何不一致 '+o.name);
   const a=clr.array.slice(),b=dyed.array;
   const mask=[];for(let i=0;i<a.length;i++)if(a[i]!==b[i])mask.push(i);
   // Time the front-to-back colour change to the passing plane tree.
   const delay=new Float32Array(mask.length),pos=target.geometry.attributes.position,point=new T.Vector3();
   for(let i=0;i<mask.length;i++){
    point.fromBufferAttribute(pos,mask[i]>>2).applyMatrix4(target.matrixWorld);
    delay[i]=.051*point.x
   }
   dye.push({clr,a,b,mask,delay});
  })
 }));
 let previous=0;
 return t=>{
  const w=smooth(t,.7,1.81);
  if(w===previous)return;
  for(const {clr,a,b,mask,delay} of dye){
   for(let j=0;j<mask.length;j++){
    const i=mask[j],u=smooth(t+delay[j],.955,1.155);
    clr.array[i]=Math.round(a[i]+(b[i]-a[i])*u)
   }
   clr.needsUpdate=true
  }
  previous=w
 }
}


function place(parent,source,name,x,y,z,size=1,angle=0,cast=false){
 const o=named(source,name).clone();o.position.set(x,y,z);o.rotation.y=angle;o.scale.setScalar(size);
 o.traverse(child=>{if(child.isMesh){child.receiveShadow=true;child.castShadow=cast}});
 parent.add(o);return o
}
function align(o,u,h,w,turn=0){
 const [x,y,z,theta]=station(u,h,w);o.position.set(x,y,z);o.rotation.y=theta+turn;return o
}


function ripples(hull,time){
 const wake=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
 uniforms:{travel:time},vertexShader:`varying vec2 st;
  void main(){st=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float travel;varying vec2 st;
 void main(){
  float d=5.73-st.x, h=abs(st.y), a=travel*3.163+d;
  float edge=min(1.41,.687*sqrt(max(0.,d)))+.217*d;
  float v=h-edge+.108*sin(a*1.64+st.y*4.)+.035*sin(a*11.);
  float l=.59+.19*sin(a*2.41-st.y*8.)+.16*sin(a*5.51+st.y*17.);
  float bow=exp(-abs(v)*8.9)+.47*exp(-abs(v+.28)*13.);
  float foam=exp(-h*.669)*smoothstep(10.6,13.1,d)*(.46+.33*sin(st.y*18.+d*8.9+a*21.)+.12*cos(d*21.+h*12.));
  float k=smoothstep(-.4,.7,d)*(1.-smoothstep(8.,20.,d));
  gl_FragColor=vec4(.94,.991,1.,k*(bow*l*1.37+1.4*foam));
 }`});
 const o=new T.Mesh(new T.PlaneGeometry(29,14).translate(-7,0,0),wake);
 o.rotation.x=-PI/2;o.position.y=.059;hull.add(o);
}
// The same physical point on the camera hosts the flash and the optical flare.
function shutter(photographer){
 const bulb=named(photographer,'FlashPoint');
 const lens=new T.Mesh(new T.PlaneGeometry(1.783,1.783),new T.ShaderMaterial({
  side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{strength:{value:0}},
  vertexShader:`varying vec2 q;void main(){q=uv-.5;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);
   gl_Position=projectionMatrix*(c+vec4(position.xy,0.,0.));}`,
  fragmentShader:`uniform float strength;varying vec2 q;void main(){
   float r=length(q);float glow=4.83*exp(-22.*r)+.126*exp(-r*6.);
   vec2 b=mat2(.97,.242,-.242,.97)*q;
   float ray=exp(-175.*abs(b.x))+exp(-175.*abs(b.y));
   gl_FragColor=vec4(.87,.94,1.,strength*(glow+.91*ray*exp(-7.61*r))*(1.-smoothstep(.3,.49,r)));
  }`}));
 bulb.add(lens);lens.position.z=.048;
 return t=>{const st=Math.exp(-(((t-5.91666)/.051)**2));lens.material.uniforms.strength.value=st;lens.visible=st>.014}
}

export async function mountBoulevard({scene,plant,populate,loader,shared,camera,cut,time}){
 const [shore,street,fleet,people,traffic]=await Promise.all(['05_Environments/reformShore','05_Environments/reformStreet','05_Environments/reformBoat','02_Characters/reformPeople','05_Environments/reformTaxi'].map(async k=>(await loader.loadAsync(new URL('../'+k+'.glb',import.meta.url).href)).scene));
 const farms=named(scene,'稻香渔歌'),lake=new T.Group();
 lake.name='湖滨新色';scene.add(lake);
 const add=(src,id,u,w,a=0,h=.124,k=1,cast=true)=>align(place(lake,src,id,0,0,0,k,0,cast),u,h,w,a);
 const prop=(id,...args)=>add(shore,id,...args);
 const shop=(id,...args)=>add(street,id,...args);
 const garden=(id,...args)=>add({getObjectByName:plant},id,...args);
 const visitors=[];
 const actor=(id,u,w,a=0,h=.125,k=1)=>{
  const person=add(people,id,u,w,a,h,k);
  if(id!=='Photographer')visitors.push([named(person,id+'Head'),u]);
  return person
 };
 // Reuse the approved approach with the outgoing side of the previous stencil.
 const flipped=new Set();
 farms.traverse(o=>{
  if(!o.isMesh||flipped.has(o.material))return;
  const m=o.material,prior=m.onBeforeCompile,key=m.customProgramCacheKey();
  flipped.add(m);m.customProgramCacheKey=()=>key+'Outgoing';
  m.onBeforeCompile=(shader,r)=>{
   prior(shader,r);
   shader.fragmentShader=shader.fragmentShader.replace('clipX.x >= selvedge','clipX.x < selvedge')
  }
 });
 const road=place(lake,shore,'Promenade',0,0,0);
 road.traverse(o=>{if(o.isMesh)o.material=groundMaterial(o.material)});
 const hills=named(scene,'Hills').clone();hills.visible=true;hills.position.set(208,0,223);hills.scale.set(1.54,1.127,1.69);lake.add(hills);
 add(shared,'NorthHill',24.459,48.04,.108,-.579,1.715,false);
 const tower=add(shared,'NorthTower',24.459,48.04,PI,4.263,.68,false);
 tower.scale.x=tower.scale.z=.425;
 const grove=[],pads=[],buds=[],green=[],leaves=[],blossoms=[];
 let seed=1994;
 const rand=(a,b)=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return a+(b-a)*seed/4294967296};
 const grid=(u,w,h,k,r=0)=>{const [x,y,z,a]=station(u,h,w);return [x,y,z,k,a+r]};
 const groups=(model,poses,cast=false,step=9)=>{
  const bins=new Map();
  for(const p of poses){
   const j=Math.floor((.397*p[0]+.917*p[2])/step);
   if(!bins.has(j))bins.set(j,[]);
   bins.get(j).push(p)
  }
  for(const b of bins.values())populate(lake,model,b,cast)
 };
 for(let j=0;j<194;j++){
  const u=rand(-37,88),w=rand(54,63)+6*cos(.091*u);
  grove.push(grid(u,w,-.61,rand(.5,1.122),j));
 }
 for(let i=0;i<236;i++){
  const a=i*2.399,d=rand(.119,.917),x=22.11*d*cos(a),z=11.34*d*sin(a);
  const h=4.215-6.403*d*d;
  if(d>.8)continue;
  const [hx,,hz,ha]=station(24.459,0,48.04);
  grove.push([hx+x*cos(ha+.108)+z*sin(ha+.108),h-.293,hz-x*sin(ha+.108)+z*cos(ha+.108),rand(.294,.661),a])
 }
 groups(plant('Pine'),grove,false,21);
 for(let u=-10;u<95;u+=.352){
  if((u>10.444&&u<24.788)||(u>36&&u<42.93)||(u>48.4&&u<64.841))continue;
  if(sin(u*.405)>.06||u<11)green.push(grid(u,3.317,.093,rand(.433,.617),u));
  if(sin(u*.405)>.337)blossoms.push(grid(u,3.074,.124,rand(.39,.626),u));
  if(u>17&&u<24)continue;
  for(let j=0;j<2;j++){
   const w=rand(4.266,6.65);
   pads.push(grid(u,w,L+.047,rand(.489,1.06),u*j));
   if(rand(0,1)>.878)buds.push(grid(u,w,L,rand(.62,.913),u+j))
  }
 }
 for(let u=-14;u<93;u+=.36)if(cos(u*.644)>.496)leaves.push(grid(u,-7.911,.118,rand(.382,.678),u));
 groups(plant('Thicket'),leaves.concat(green),true);groups(named(shared,'Wildflowers'),blossoms);
 groups(plant('Pad'),pads);groups(plant('Bloom'),buds);
 for(let u=-17;u<88;u+=2.23)if((u<13.41||u>18.114)&&(u<48.223||u>63.177))prop('LakeRail',u,3.734,0,.123,1,false);
 for(let u of [-4.904,5.49,36.19,73.241,87.996])garden('Willow',u,3.368,u,.125,.96);
 for(let u of [-6.138,2.66,36.18,62.158,73.283,81.349])prop('PlaneTree',u,-8.026,0,.128,.937);
 for(let u of [-6.218,9.92,46.912,70.136,82.721])prop('DoubleLamp',u,-8.112,.28,.125,1.15);
 prop('Jetty',15.689,3.702,0,.111);
 prop('TicketBooth',12.883,2.838,PI,.117);
 prop('Sunshade',18.931,2.526,-.12,.114,.966);
 const pinwheels=[];
 for(const [u,w,h,k] of [[13.782,1.863,2.061,.834],[12.06,1.81,1.953,.738],[12.984,1.711,1.735,.709]])pinwheels.push(prop('Pinwheel',u,w,PI,h,k,false));
 actor('FlowerLady',13.261,2.752,PI,.122,.982);actor('Tourist',14.71,2.376,-2.477);actor('FlowerLady',16.305,4.87,-2.812,.099);
 actor('DenimYouth',19.338,2.677,2.617);actor('Photographer',18.456,2.444,PI);
 actor('FlowerLady',9.31,2.31,PI*.833);
 actor('Tourist',34.67,2.91,PI*1.34);
 const boat=add(fleet,'MotorLaunch',21,11,0,L,1,true);
 const pedal=[];
 for(let [u,w,a] of [[19.255,6.881,-.287],[14.004,10.541,PI-.337],[10.142,6.813,PI+.144],[31.6,23.668,-.328]]){
  pedal.push(add(fleet,'PedalBoat',u,w,a,L,.979))
 }
 add(fleet,'MotorLaunch',-9.789,36.066,PI+.146,L,.836,false);
 for(let [name,u,w,a] of [['Department',-9,-12.526,0],['MusicShop',-.34,-12.21,0],['PhotoShop',7.737,-12.136,0],['Apartment',20.71,-13.543,.04],['Department',34.273,-12.421,0],['MusicShop',43.372,-12.147,0],['PhotoShop',51.268,-12.493,0],['Department',60.547,-12.338,0],['Apartment',74.516,-13.09,-.041],['MusicShop',86.253,-12.111,.042]]){
  shop(name,u,w,a)
 }
 for(let [u,w,a] of [[-2,-27,.113],[34,-26.79,-.106],[72,-32.146,.09]])shop('Hotel',u,w,a,.12,1,false);
 const site=shop('TowerSite',56.347,-35.197,-.058,.121,.712,false),crane=named(site,'CraneJib');
 shop('Apartment',18.968,-27.408,.097,.12,.916,false);
 for(const [name,u,w,a] of [['Tourist',36.964,-9.73,.579],['DenimYouth',41.39,-9.173,-.716],['FlowerLady',46.6,-9.47,1.026],['DenimYouth',50.69,-10.745,-1.942],['Tourist',51.94,-9.491,-1.044],['FlowerLady',55.872,-8.63,1.014],['DenimYouth',59.672,-9.562,.027],['Tourist',63.894,-9.483,.51],['FlowerLady',66.15,-10.26,-.355],['Photographer',72.298,-8.597,-.223]])actor(name,u,w,a);
 const photo=actor('Photographer',57.623,-8.525,-.42),flashPoint=shutter(photo);
 prop('Sunshade',45.722,-9.675,.31,.128,.829);prop('Sunshade',64.022,-9.789,.32,.127,.853);
 const taxi=add(traffic,'LakeTaxi',79.13,-5.853,PI,0),second=add(traffic,'LakeTaxi',-10,-2.938,0,0);
 const wheels=car=>['TaxiFL','TaxiFR','TaxiRL','TaxiRR'].map(n=>named(car,n));
 const mainWheels=wheels(taxi),rearWheels=wheels(second);
 // Crop the new era to the other side of the passing trunk.
 wovenWipe(lake,cut,false);
 ripples(boat,time);
 for(const car of [taxi,second]){
  for(const [x,z,u,w] of [[0,0,4.667,1.886],[-1.275,-.712,.56,.32],[-1.275,.712,.56,.32],[1.275,-.712,.56,.32],[1.275,.712,.56,.32]]){

   const under=new T.Mesh(new T.PlaneGeometry(2,2),contact());
   under.geometry.rotateX(-PI/2);under.scale.set(u*.573,1,w*.601);under.position.set(x,.012,z);car.add(under)
  }
 }
 const veil=new T.Group();veil.name='梧桐与风车';scene.add(veil);align(veil,10.985,0,-3.82);
 place(veil,shore,'PlaneTree',0,0,0,.879);
 for(let [x,y,k] of [[-.35,2.319,1.14],[.141,1.739,.876],[.396,2.671,.917]]){
  pinwheels.push(place(veil,shore,'Pinwheel',x,y,-.35,k*.51,PI))
 }
 const probe=V();
 return t=>{
  veil.visible=t>.126&&t<2.181;veil.updateMatrixWorld(true);
  cut.value=t<.645?-2:t>1.482?2:probe.set(0,1.8,0).applyMatrix4(veil.matrixWorld).project(camera).x;
  farms.visible=cut.value<1.017;lake.visible=cut.value>-1.022;
  for(const [j,wheel] of pinwheels.entries())wheel.rotation.z=.762*j+(.91+.08*j)*t*5.107+.51*sin(3*t+j);
  const run=3.492*t;
  align(boat,22.251+run,L+.023*sin(2.131*t),13.872+.195*cos(.891*t),.054*sin(.891*t));
  boat.rotation.x=.011*sin(t*1.433);boat.rotation.z=.004*cos(t*2.14);
  for(const [i,o] of pedal.entries()){o.position.y=L+.037*sin(2.93*t+i);o.rotation.z=.024*sin(t*1.93+.767*i);o.rotation.x=.048*cos(t*2.219+i)}
  crane.rotation.y=-.14+.024*t;
  for(const [head,off] of visitors)head.rotation.y=.192*sin(1.774*t+off);
  const metres=8.725*t+.055*t*t;
  photo.rotation.y=station(57.623)[3]+Math.atan2(metres-57.623,8.525);
  flashPoint(t);
  for(const [car,rolling,u0,w,turn,speed] of [[taxi,mainWheels,101.411,-5.879,PI,10.343],[second,rearWheels,-17.11,-2.819,0,8.809]]){
   const u=u0+speed*t*(turn?-1:1);
   align(car,u,0,w,turn);
   const distance=Math.abs(u-u0+w*(station(u)[3]-station(u0)[3]));
   for(const wheel of rolling)wheel.rotation.z=-distance/.307
  }
 }
}
