import * as T from '../vendor/three.module.js';
const V=(...a)=>new T.Vector3(...a),smooth=T.MathUtils.smootherstep;
// A single moon direction in world space drives the sky disk and its broken path of light.
// Daylight optics remain exact at the incoming boundary.
export function moonlight({scene,sky,water,key,fill,fx,body}){
 const night={value:0},horizon={value:0},moon={value:V(.942,.269,-.338).normalize()};
 const summer=V(.431,.29,-.584).normalize();
 const hemi=scene.children.find(x=>x.isHemisphereLight);
 const edge=new T.DirectionalLight(0x84e6ff,0),portrait=new T.PointLight(0xffce96,0,6,2);
 edge.target=body;scene.add(edge,portrait);
 // Intermittent low, warm light as the riders pass the lanterns.
 const lantern=new T.PointLight(0xff9b4f,0,4.8,2);
 const guides=[];scene.getObjectByName('三潭印月').traverse(o=>{if(o.name==='PathLamp')guides.push(o.position.clone())});
 scene.add(lantern);
 for(const o of [sky,water]){
  const material=o.material,old=material.onBeforeCompile;
  material.onBeforeCompile=(s,r)=>{
   old(s,r);
   Object.assign(s.uniforms,{night,horizon,moon});
   s.fragmentShader='uniform float night,horizon; uniform vec3 moon;\n'+s.fragmentShader
   .replace('gl_FragColor=vec4(c,1.);',`
   if(night>.00001){
    float md=distance(d,moon);
    vec3 late=mix(vec3(.703,.236,.115),vec3(.113,.159,.376),smoothstep(.015,.354,h));
    vec3 navy=mix(vec3(.086,.183,.243),vec3(.004,.014,.068),smoothstep(.015,.461,h));
    vec3 air=mix(late,navy,horizon);
    air+=mix(vec3(.186,.092,.07),vec3(.044,.059,.101),horizon)*cloud;
    vec2 glitter=d.xz/(1.+h)*327.;
    float star=hash(floor(glitter));
    air+=vec3(.56,.752,1.)*step(.983,star)*smoothstep(.06,.41,h)*horizon*(1.-smoothstep(.02,.21,length(fract(glitter)-.5)));
    vec2 face=vec2(dot(d,normalize(vec3(-moon.z,0.,moon.x))),d.y-moon.y)*17.5;
    float maria=smoothstep(.38,.69,.42*sno(face*3.1)+.32*sno(face*6.9)+.26*sno(face*16.31));
    vec3 lunar=vec3(2.12,1.754,1.06)*(.985-.293*maria-.059*sno(face*48.));
    float halo=.136*exp(-md*5.1)+.35*exp(-md*19.)+.64*exp(-abs(md-.056)*83.);
    air+=halo*vec3(.83,.915,.86);
    air=mix(air,lunar,(1.-smoothstep(.055,.057,md))*(1.-.192*cloud));
    c=mix(c,air,night);
   }
   gl_FragColor=vec4(c,1.);`)
   .replace('gl_FragColor=vec4(mix(water,vec3(.93,.84,.62),smoothstep(13.,83.,dist)*.74),1.);',`
   vec3 lake=mix(water,vec3(.93,.84,.62),smoothstep(13.,83.,dist)*.74);
   if(night>.00001){
    float wave=sno(xz*vec2(5.,32.)+vec2(-t,t*2.3));
    float dMoon=length(normalize(R.xz)-normalize(moon.xz));
    float trail=exp(-dMoon*(9.+19.*wave))*smoothstep(.015,.19,R.y)*exp(-abs(R.y-moon.y)*6.);
    float twinkle=smoothstep(.52,.774,wave-.16*rip);
    float lamp=smoothstep(.125,.638,refl.r-.52*refl.b);
    vec3 depth=mix(vec3(.007,.053,.084),vec3(.013,.113,.126),sno(xz*.14));
    vec3 bluemix=mix(depth,refl,.458+.324*f);
    bluemix+=lamp*refl*vec3(.63,.419,.22);
    bluemix+=vec3(1.11,.97,.664)*trail*(.122+.956*twinkle);
    bluemix+=vec3(.036,.083,.117)*max(rip,0.);
    bluemix=mix(bluemix,vec3(.045,.105,.157),smoothstep(30.,87.,dist)*.71);
    lake=mix(lake,bluemix,night);
   }
   gl_FragColor=vec4(lake,1.);`);
  }
 }
 return (local,p)=>{
  const {x,z,heading,s}=p,b=smooth(local,.486,2.872),d=smooth(local,1.35,3.715);
  night.value=b;horizon.value=d;
  fx.sun.value.copy(summer).lerp(moon.value,b).normalize();
  key.position.set(x-2.7+9.05*b,11.09-4.2*b,z-7.2);key.target.position.set(x,0,z);
  key.color.setHex(0xffebbc).lerp(new T.Color(0x93b9fa),d);
  key.intensity=3.65-2.311*b;
  hemi.color.setHex(0xe4f2ff).lerp(new T.Color(0x82b9ff),d);
  hemi.groundColor.setHex(0xd1b8a2).lerp(new T.Color(0x5b70a8),b);
  hemi.intensity=1.15-.623*b;
  fill.intensity=1.15-.779*b;fill.color.setHex(0xdcf6fe).lerp(new T.Color(0xd2c0ce),d);
  edge.position.set(x+3,4.3,z-3.15);
  edge.intensity=.831*b;
  const toWorld=(u,y,w)=>V(x+u*Math.cos(heading)+w*Math.sin(heading),y,z-u*Math.sin(heading)+w*Math.cos(heading));
  portrait.position.copy(toWorld(1.057,3.5,2.89));
  portrait.intensity=b*(20.5+1.1*Math.cos(s*.91));
  const post=guides.reduce((a,c)=>Math.abs(c.x-x)<Math.abs(a.x-x)?c:a);
  lantern.position.copy(post);lantern.position.y=.596;
  lantern.intensity=2.42*b*(1-smooth(Math.abs(post.x-x),.461,1.959));
  for(const l of [portrait,lantern,edge])l.visible=b>.00001;
  scene.fog.color.setHex(0xc2d8db).lerp(new T.Color(0xb18a88),b).lerp(new T.Color(0x33527a),d);
  scene.fog.density=.0172+.0024*b
 }
}
