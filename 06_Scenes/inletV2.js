import {poseFisher} from './coopFisher.js';
import {station,fieldY,edge} from './coopPath.js';
import {groundMaterial} from './optics.js';
import * as T from '../vendor/three.module.js';
import {road,lakeLevel as L} from './path.js';
import {wovenWipe} from './yuanWharf.js';
const V=(...q)=>new T.Vector3(...q),{sin,cos,PI,abs}=Math,smooth=T.MathUtils.smootherstep;
const named=(g,k)=>{const a=g.getObjectByName(k);if(!a)throw Error(k+' 缺失');return a};
export async function changeDyes(vehicle,loader){
 const dye=[];
 vehicle.updateMatrixWorld(true);
 await Promise.all(['legs','robe','traveler'].map(async key=>{
  const alt=(await loader.loadAsync(new URL('../04_Clothing/Coop/'+key+'.glb',import.meta.url).href)).scene;
  const root=alt.children[0];
  root.traverse(o=>{
   if(!o.isMesh)return;
   const target=o.name.startsWith('mesh_')?named(vehicle,o.parent.name).children[o.parent.children.indexOf(o)]:named(vehicle,o.name);
   if(!target?.isMesh)throw Error('衣片 '+o.parent.name+' / '+o.name);
   const clr=target.geometry.attributes.color,dyed=o.geometry.attributes.color;
   if(clr.count!==dyed.count||clr.itemSize!==4)throw Error('衣装几何不一致 '+o.name);
   const a=clr.array.slice(),b=dyed.array;
   const mask=[];for(let i=0;i<a.length;i++)if(a[i]!==b[i])mask.push(i);
   // Time the front-to-back colour change to the passing willow tree.
   const delay=new Float32Array(mask.length),pos=target.geometry.attributes.position,point=new T.Vector3();
   for(let i=0;i<mask.length;i++){
    point.fromBufferAttribute(pos,mask[i]>>2).applyMatrix4(target.matrixWorld);
    delay[i]=.121*point.x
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
    const i=mask[j],u=smooth(t+delay[j],1.137,1.362);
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

function swayPlant(o,time,pivot,strength,instanced=true){
 o.traverse(node=>{
  if(!node.isMesh)return;
  const m=node.material=node.material.clone();m.customProgramCacheKey=()=>['Hay',pivot,strength,instanced].join(':');
  m.onBeforeCompile=s=>{
   s.uniforms.farmTime=time;
   s.vertexShader='uniform float farmTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vec3 foot=${instanced?'instanceMatrix[3].xyz':'modelMatrix[3].xyz'};
    float a=farmTime*2.36+.91*foot.z-.54*foot.x+.73*position.z;
    float wt=smoothstep(${pivot.toFixed(3)},${(pivot+1.02).toFixed(3)},position.y);
    transformed.x+=${strength.toFixed(4)}*wt*(.63*sin(a)+.377*cos(a*1.79+position.x*1.49));
    transformed.z+=${strength.toFixed(4)}*wt*.37*cos(a*.92);
   `)
  }
 })
}
function swing(g,t,phase){
 const a=phase+t*10.511;
 for(const [side,wing,tip] of [[1,'GreatWing','GreatTip'],[-1,'NearWing','NearTip']]){
  const inner=named(g,wing),outer=named(g,tip);
  inner.rotation.x=-side*(.238+.671*cos(a));inner.rotation.z=.16*sin(a+.391);
  outer.rotation.x=-side*(-.218+.448*cos(a-.91));outer.rotation.y=side*.18*sin(a)
 }
}
function droplets(parent){
 const geom=new T.BufferGeometry(),start=[],velocity=[],age=[];
 for(let j=0;j<132;j++){
  const q=j*2.39996,d=.747*Math.pow((j%43)/43,.581);
  const t=3.27+.774*((j*13)%127)/127;
  const angle=-.125+.435*smooth(t,2.892,4.084);
  start.push(2.57*cos(angle)+1.58+cos(q)*d,1.23+2.57*sin(angle)-1.528+.249*d,sin(q)*d);
  velocity.push(.186*cos(q),.118+.275*sin(q),.289*sin(q));age.push(t);
 }
 geom.setAttribute('position',new T.Float32BufferAttribute(start,3));
 geom.setAttribute('speed',new T.Float32BufferAttribute(velocity,3));
 geom.setAttribute('onset',new T.Float32BufferAttribute(age,1));
 const clock={value:0},scale={value:1};
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{clock,scale},
  vertexShader:`attribute float onset;attribute vec3 speed;uniform float clock,scale;varying float a;void main(){
   float t=clock-onset;vec3 p=position+speed*t;p.y-=4.9*t*t;
   a=step(0.,t)*smoothstep(-.011,.011,p.y);
   vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=scale*clamp(22./(-mv.z),.75,3.75);
  }`,fragmentShader:`varying float a;void main(){gl_FragColor=vec4(1.,.963,.68,a*(1.-smoothstep(.21,.51,length(gl_PointCoord-.5))));}`});
 const obj=new T.Points(geom,m);parent.add(obj);
 obj.onBeforeRender=renderer=>scale.value=(renderer.getRenderTarget()?.height||720)/720;
 return t=>{clock.value=t;obj.visible=t>3.21&&t<4.42}
}
export async function mountInlet({scene,loader,plant,populate,shared,camera,cut,time}){
 const [shore,fields,craft,people,buildings]=await Promise.all(['05_Environments/coopShore','05_Environments/coopFields','05_Environments/coopBoat','02_Characters/coopPeople','05_Environments/coopVillage'].map(async k=>(await loader.loadAsync(new URL('../'+k+'.glb',import.meta.url).href)).scene));
 const old=named(scene,'湖滨晨曲'),layer=new T.Group();layer.name='稻香渔歌';scene.add(layer);
 const add=(src,id,u,w,angle=0,h=fieldY(u,w),k=1,cast=true)=>align(place(layer,src,id,0,0,0,k,0,cast),u,h,w,angle);
 const prop=(id,...args)=>add(shore,id,...args);
 const actor=(id,...args)=>add(people,id,...args);
 const bush=(id,...args)=>add({getObjectByName:plant},id,...args);
 const clay=place(layer,shore,'FieldTrack',0,0,0);
 clay.traverse(o=>{if(o.isMesh)o.material=groundMaterial(o.material)});
 place(layer,fields,'TerracedBank',0,0,0);
 place(layer,fields,'RiceTerraces',0,0,0);
 const hills=named(scene,'Hills').clone();hills.visible=true;
 hills.position.set(177,0,181);hills.scale.set(1.621,1.153,1.554);layer.add(hills);
 let seed=1956;
 const rand=(a,b)=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return a+(b-a)*seed/4294967296};
 const grid=(u,w,h=fieldY(u,w),s=1,rot=0)=>{const [x,y,z,a]=station(u,h,w);return [x,y,z,s,a+rot]};
 // Subdivide long instance rows to avoid submitting the entire crop on each pass.
 const patch=(model,poses,cast=false,size=8)=>{
  const cells=new Map();
  for(const p of poses){
   const id=Math.floor((.47*p[0]+.88*p[2])/size);
   if(!cells.has(id))cells.set(id,[]);
   cells.get(id).push(p)
  }
  for(const cell of cells.values())populate(layer,model,cell,cast)
 };
 const sit=(u,w)=>fieldY(u,w)-.04;
 const village=(id,u,w,theta=0,k=1,cast=true)=>add(buildings,id,u,w,PI+theta,sit(u,w),k,cast);
 for(let [k,u,w,a] of [['FarmHouse',-4,6.241,.028],['LoftHouse',5.32,7.474,.114],['SupplyShop',15.056,6.646,-.023],['FarmHouse',23.79,15.681,.131],['LoftHouse',33.402,17.644,-.218],['FarmHouse',41.781,16.893,.124],['FarmHouse',50.09,23.658,-.232],['LoftHouse',57.873,24.922,.309],['FarmHouse',66.814,23.321,.112],['FarmHouse',75.413,10.218,-.173],['LoftHouse',84.01,11.896,.13]])village(k,u,w,a);
 village('HarvestYard',5.587,6.141,.105,.9);
 village('HarvestYard',36.307,16.824,-.041,.924);
 village('HarvestYard',72.34,8.117,.198);
 const shopper=actor('CoopWoman',16.58,5.013,PI+.145);
 const loaderMan=actor('BasketCarrier',12.814,3.421,1.706);
 const onlooker=actor('CoopWoman',7.43,2.621,PI-.687);
 actor('BasketCarrier',41.696,13.408,-1.71);
 actor('CoopWoman',25.41,13.826,-2.549);
 actor('BasketCarrier',68.8,2.441,1.553);
 const cycle=add(craft,'Roadster',17.758,3.858,.22);
 add(craft,'Roadster',14.77,4.52,-.154);
 add(craft,'Roadster',69.921,6.239,PI+.194);
 const harvesters=[];
 for(let [u,w,a,k] of [[46.51,3.313,1.734,1.037],[49.178,4.822,2.15,.978],[51.72,3.525,1.32,1.012],[53.144,5.917,1.455,1.04],[56.788,8.741,2.022,.986],[62.12,2.713,-1.44,.968],[64.94,4.881,2.401,1.021]]){
  const style=['RiceHarvester','BlueHarvester','FlaxHarvester','RiceHarvester','FlaxHarvester','BlueHarvester','RiceHarvester'][harvesters.length];
  const worker=actor(style,u,w,a,fieldY(u,w),k);
  harvesters.push([named(worker,'HarvestTorso'+style),rand(0,6)])
 }
 actor('BasketCarrier',56.267,6.584,1.536);
 actor('CoopWoman',65.803,6.661,PI+.317);
 for(const u of [2.522,8.939,19.649,70.574,72.161])prop('LowFence',u,2.163,0,fieldY(u,2.163));
 const boat=add(craft,'FishingBoat',33.659,5.283,-.346,L);
 const boom=named(boat,'LiftBoom'),net=named(boat,'LiftNet'),fisher=place(boat,people,'CoopFisher',.34,.24,0,1,PI/2,true);
 const cargo=add(craft,'CargoBoat',28.561,10.889,PI+.052,L);
 place(cargo,people,'CoopWoman',-1.672,.241,.012,.976,PI*.652,true);
 const drops=droplets(boat);
 prop('LandingStage',31.517,13.071,PI-.013,-.098,.636);
 actor('BasketCarrier',31.525,11.625,PI,-.087,.947);
 const cutTree=align(place(scene,shore,'VeilWillow',0,0,0,1,0,false),10.191,0,-3.491);
 swayPlant(cutTree,time,2.173,.063,false);
 const veilScreen=V();
 const grass=[],bushes=[],herbs=[],reeds=[],pads=[],pink=[],pine=[],grove=[],gold=[],far=[],stacks=[],fieldsides=[];
 for(let u=-8.359;u<84;u+=.408){
  for(const side of [-1,1]){
   if(side===1&&u>6.765&&u<20.66)continue;
   herbs.push(grid(u,side*rand(1.196,1.526),-.041,rand(.377,.677),u*1.631));
   if(sin(u*.97)+cos(u*1.015)+side>.57)bushes.push(grid(u,side*1.523,-.118,rand(.354,.616),u))
  }
  if(sin(u*.86)<.309)grass.push(grid(u,-1.228,-.04,rand(.386,.748),u));
 }
 for(let u=-5;u<87;u+=.625){
  if(u>21.41&&u<44.24)grove.push(grid(u,edge(u)+.087,fieldY(u,edge(u))-.188,rand(.436,.844),u));
  if((u>22.33&&u<25.89)||(u>41.19&&u<43.689))reeds.push(grid(u,edge(u)-.483,L,rand(.62,1.172),u));
  if(cos(.738*u)>.361&&u>14.1)reeds.push(grid(u,-2.571,L,rand(.352,.567),u))
 }
 for(let i=0;i<244;i++){
  const u=rand(4,77),w=rand(-4.71,-2.326);
  pads.push(grid(u,w,L+.031,rand(.62,1.086),i));
  if(i%13===0)pink.push(grid(u,w,L,rand(.636,.943),i))
 }
 for(let j=0;j<86;j++){
  const u=rand(23.4,43.67),w=edge(u)-rand(.406,1.487);
  if(w<3||w>9.77&&abs(u-37)<2.4)continue;
  pads.push(grid(u,w,L+.054,rand(.673,.988),j*2.4))
 }
 for(let j=0;j<246;j++){
  const u=rand(-15,99),w=rand(24.11,42.681);
  pine.push(grid(u,w,fieldY(u,w),rand(.413,1.493),j*2.399));
  if(j%2===0)grove.push(grid(u,w-1.422,fieldY(u,w-.93),rand(.95,2.375),j))
 }
 for(let [u,w,k] of [[-.52,4.136,.98],[10.24,5.372,1.183],[20.69,6.768,1.198],[26.917,13.359,1.342],[39.269,13.855,1.002],[44.029,9.911,1.171],[60.236,17.97,1.341],[69.524,3.732,1.236],[76,3.14,1.144]]){
  bush('Willow',u,w,u*.878,fieldY(u,w),k)
 }
 for(let k=0;k<4;k++){
  const w=2.567+4.325*k;
  for(let j=0;j<2;j++){
   const x=44.56+11.873*j+.278*k;
   for(let row=0;row<6;row++){
    const w2=w+.359+row*.61;
    for(let i=0;i<16;i++){
     const u=x+.27+.716*i;
     let s=rand(.774,1.081);
     if(k===0&&j===0&&i<12)s*=.416;
     if(k===0&&j===1&&u>60.37&&u<63.086)s*=.509;
     (k===0?gold:far).push(grid(u,w2,fieldY(u,w2),s,rand(0,6)))
    }
   }
   for(let i=0;i<24;i++){
    const u=x+.216+.47*i;
    fieldsides.push(grid(u,w-.249,fieldY(u,w-.249)-.073,rand(.442,.668),i))
   }
  }
 }
 for(let [u,w] of [[46.18,2.591],[47.89,3.071],[50.714,2.582],[55.07,2.426],[56.121,3.37],[60.771,3.537],[64.036,2.309],[65.819,2.409],[68.578,4.789],[67.969,5.798],[35.445,13.996]]){
  stacks.push(grid(u,w,fieldY(u,w),rand(.777,1.184),u))
 }
 const stalks=(id,poses,amplitude,pivot,cast=false)=>{
  const model=named(fields,id).clone();swayPlant(model,time,pivot,amplitude);
  patch(model,poses,cast)
 };
 stalks('GoldCluster',gold,.13,.037);stalks('DistantCluster',far,.111,.072);
 stalks('Reed',reeds,.132,.071);stalks('EdgeGrass',herbs.concat(fieldsides),.106,.027);
 patch(named(fields,'Sheaf'),stacks,true);
 patch(plant('Grove'),grove);patch(plant('Pine'),pine);
 patch(plant('Thicket'),bushes,true);patch(named(shared,'Wildflowers'),grass);
 patch(plant('Pad'),pads);patch(plant('Bloom'),pink);
 const birds=[0,1,2].map((j)=>prop('LittleEgret',42.01,5.905,0,1,1.051-.123*j,false));
 wovenWipe(layer,cut,false);
 return t=>{
  const on=t>.162&&t<2.463;
  cutTree.scale.setScalar(.846);cutTree.visible=on;cutTree.updateMatrixWorld(true);
  cut.value=t<.621?-2:t>1.868?2:veilScreen.set(.021,1.741,0).applyMatrix4(cutTree.matrixWorld).project(camera).x;
  old.visible=cut.value<1.018;layer.visible=cut.value>-1.023;
  const a=-.125+.435*smooth(t,2.892,4.084)-.067*smooth(t,4.161,5.44);
  boom.rotation.z=a;net.rotation.z=-a;poseFisher(fisher,a);drops(t);
  for(const [i,g] of [cargo,boat].entries()){
   g.position.y=L+.018*sin(2.637*t+i);
   g.rotation.x=.017*sin(t*2.171+i*2.4);g.rotation.z=.0085*cos(t*2.533+.863*i)
  }
  for(const [torso,phase] of harvesters)torso.rotation.x=.105*sin(3.01*t+phase)-.021*cos(2*t+phase);
  for(const [o,u,offset] of [[shopper,16.58,PI+.145],[loaderMan,12.814,1.706],[onlooker,7.43,PI-.687]])o.rotation.y=station(u)[3]+offset+.2*sin(t*1.973+u);
  for(const [j,bird] of birds.entries()){
   // Fly into the frame from behind the trees, skim the water and bank toward the fields.
   const k=t-3.243-j*.061,run=smooth(k,-.142,1.37);
   const u=31.04+8.61*k-1.671*j,w=7.531+.858*j-2.791*run+.411*sin(k*1.286);
   const h=.413+j*.168+3.956*smooth(k,0,1.436)+.245*cos(2.02*k+j)+.078*sin(t*10.511+j)+6*(1-smooth(u,16,26));
   align(bird,u,h,w,.293*sin(PI*run));
   bird.rotation.z=.064*sin(k*2.2)+.403*sin(PI*run)-.521*sin(PI*smooth(u,16,26));swing(bird,t+.171*j,j*.159);
  }
 }
}
