import * as T from '../vendor/three.module.js';
// The rain, wet gravel, light and water share deterministic global time.
export function summerRain(scene,sky,water,path,time){
 const monsoon={value:0},rain={value:0};
 const weather=s=>{
  s.uniforms.summer=monsoon;s.uniforms.shower=rain;
  s.fragmentShader='uniform float summer, shower;\n'+s.fragmentShader.replace('gl_FragColor=vec4(c,1.);',`
    vec3 evening=c*vec3(1.19,.834,.8)+vec3(.188,.032,.046)*(1.-smoothstep(.0,.41,h));
    vec3 after=mix(c*vec3(.83,1.,1.08),vec3(.68,.82,.84)+.34*cloud,shower*.78);
    c=mix(evening,after,summer);
    gl_FragColor=vec4(c,1.);`).replace('vec4 uv=mirror',`
    // A moving, irregular point process. Each pulse expands in lake coordinates.
    float rings=0.;
    if(shower>.002 && dist<39.){
     vec2 grid=xz*1.19;
     vec2 cell=floor(grid);
     float seed=hash(cell);
     float tick=time*(.89+.69*seed)+seed*18.;
     vec2 cent=vec2(hash(cell+floor(tick)),hash(cell.yx-floor(tick)+11.))*.42+.29;
     float phase=fract(tick);
     float d=length(fract(grid)-cent)-phase*.31;
     rings=(1.-phase)*sin(d*154.)*(1.-smoothstep(.006,.074,abs(d)))*smoothstep(.0,.12,phase)*scale;
     rip+=rings*shower*.17;
    }
    vec4 uv=mirror`).replace('vec3 water=mix(deep,refl,f);',`
    deep=mix(deep*vec3(1.36,.69,.99),deep*vec3(.83,.931,1.118),summer);
    vec3 water=mix(deep,refl,.098*(1.-summer)+.039*summer+f);
    water+=shower*max(rings,0.)*vec3(.17,.206,.216);`);
 };
 water.material.onBeforeCompile=sky.material.onBeforeCompile=weather;
 const mats=[];
 path.traverse(o=>{
  if(!o.isMesh)return;
  const orig=o.material,m=orig.clone(),original=orig.onBeforeCompile;mats.push({o,orig,m});
  m.customProgramCacheKey=()=> 'RainRoad';
  m.onBeforeCompile=(s,r)=>{
   original(s,r);s.uniforms.shower=rain;s.uniforms.summer=monsoon;
   s.fragmentShader='uniform float shower,summer;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    float damp=summer*(.29+.36*shower+.33*smoothstep(.36,.7,sno(pp*vec2(1.1,1.47))));
    diffuseColor.rgb*=mix(vec3(1.),vec3(.47,.585,.76),damp);
    roughnessFactor=mix(roughnessFactor,.273,damp);`)
  }
 });
 const n=5100;
 const seeds=new Float32Array(n*6),tails=new Float32Array(n*2);
 let seed=1638;function r(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 for(let j=0;j<n;j++){
  const x=r()*46-23,y=r()*8,z=r()*33-18;
  seeds.set([x,y,z,x,y,z],6*j);tails[2*j+1]=1
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(seeds,3));g.setAttribute('tip',new T.BufferAttribute(tails,1));
 const m=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{time,shower:rain},
  vertexShader:`attribute float tip;uniform float time,shower;varying float strength;
  void main(){
   float w=fract(position.x*41.52+position.y*.06+position.z*3.53);
   float f=mod(position.y-time*(6.48+2.76*w),8.);
   vec3 p=position;p.y=f-.59+tip*(.075+.097*w);
   p.x+=time*.712-p.y*.096;
   p.z+=.12*p.y;
   vec4 q=viewMatrix*modelMatrix*vec4(p,1.);
   float d=-q.z;
   strength=(.148+.352*w)*shower*smoothstep(1.2,4.5,d)*(1.-smoothstep(11.,34.,d))*(1.-tip*.94);
   gl_Position=projectionMatrix*q;
  }`,
  fragmentShader:`varying float strength;void main(){gl_FragColor=vec4(.787,.948,1.,strength);}`
 });
 const drops=new T.LineSegments(g,m);
 drops.frustumCulled=false;drops.rotation.y=-.753;drops.position.set(100,0,43.5);scene.add(drops);
 return (summer,amount)=>{for(const {o,orig,m} of mats)o.material=summer>0?m:orig;monsoon.value=summer;rain.value=amount;drops.visible=amount>.003}
}
