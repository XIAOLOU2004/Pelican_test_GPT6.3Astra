import * as T from '../vendor/three.module.js';
import {lakeLevel as L} from './path.js';
const noise=`
 float hash(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float sno(vec2 p){vec2 i=floor(p);vec2 f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
`;
const vertexShader=`
 varying vec3 vWorld;
 void main(){
  vec4 w=modelMatrix*vec4(position,1.);vWorld=w.xyz;
  gl_Position=projectionMatrix*viewMatrix*w;
 }
`;
export function skyMaterial(sun){
 return new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{sun},vertexShader,fragmentShader:`
 varying vec3 vWorld; uniform vec3 sun;
 ${noise}
 void main(){
  vec3 d=normalize(vWorld-cameraPosition);
  float h=max(.0,d.y),g=distance(d,sun);
  vec3 c=mix(vec3(1.32,.98,.62),vec3(.16,.55,.72),smoothstep(.01,.51,h));
  float cloud=0.;
  if(h>.03){
    vec2 q=vec2(d.x,d.z)/(.07+h)*vec2(1.6,3.6);
    cloud=smoothstep(.48,.77,.55*sno(q)+.3*sno(q*2.4)+.15*sno(q*6.))*smoothstep(.03,.22,h);
  }
  c=mix(c,vec3(1.21,1.12,.94),cloud*.76);
  c+=vec3(1.,.67,.31)*(.43*exp(-g*3.)+1.9*exp(-g*19.)+2.*(1.-smoothstep(.027,.030,g)));
  gl_FragColor=vec4(c,1.);
 }`});
}
export function groundMaterial(mat){
 mat=mat.clone();
 mat.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 pWorld;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n pWorld=position;');
  s.fragmentShader='varying vec3 pWorld;\n'+noise+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 pp=pWorld.xz+vec2(.7,1.)*pWorld.y;
   float grit=.68+.25*sno(pp*vec2(1.1,3.7))+.22*sno(pp*vec2(29.,63.))+.11*sno(pp*167.);
   float rz=pp.y-.005*(pp.x-10.)*(pp.x-10.);
   float tracks=1.-smoothstep(.008,.066,abs(abs(rz+.024*sin(pp.x*1.7))-.42));
   diffuseColor.rgb*=mix(.83,1.,grit)*grit*(1.-tracks*.092);
  `);
 };
 return mat;
}
export function contact(){
 return new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:`varying vec2 p;
 void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 p;
 void main(){gl_FragColor=vec4(.026,.015,.008,.7*exp(-3.3*dot(p,p)));}`})
}
export function waterMaterial(texture,matrix,time,sun){
 return new T.ShaderMaterial({uniforms:{picture:{value:texture},mirror:{value:matrix},time,sun},vertexShader,fragmentShader:`
 varying vec3 vWorld; uniform sampler2D picture; uniform mat4 mirror;
 uniform float time; uniform vec3 sun;
 ${noise}
 void main(){
  vec2 xz=vWorld.xz;
  vec3 eye=cameraPosition-vWorld;
  float dist=length(eye);
  vec3 V=normalize(eye);
  float scale=1.-smoothstep(11.,53.,dist);
  float t=time*.52;
  vec2 w=xz*vec2(1.4,6.);
  float a=sno(w+vec2(t*1.6,t))-.5;
  float b=sno(w*2.4+vec2(-t,t*1.76))-.5;
  float l=sin(w.y*1.8+w.x*.67+t*3.+a*4.7)*.23;
  float rip=(a+.56*b+l)*scale+.28*(sno(w*.32+t)-.5);
  vec4 uv=mirror*vec4(vWorld,1.);
  vec2 p=uv.xy/uv.w*.5+.5;
  p+=vec2(a*.008,rip*.026)*(.52+.58*scale);
  vec3 refl=texture2D(picture,clamp(p,.002,.998)).rgb;
  vec3 N=normalize(vec3((a-b)*.088,1.,rip*.17));
  vec3 R=reflect(-V,N);
  float sparkle=pow(max(0.,dot(R,sun)),560.);
  float shore=abs(xz.y-.005*(xz.x-10.)*(xz.x-10.));
  float f=.25+.54*pow(1.-abs(dot(V,N)),3.);
  vec3 deep=mix(vec3(.032,.226,.19),vec3(.122,.39,.32),sno(xz*.22));
  vec3 water=mix(deep,refl,f);
  water+=vec3(.06,.086,.069)*rip;
  water+=vec3(2.4,1.71,.94)*sparkle;
  water*=mix(.58,1.,smoothstep(1.72,2.56,shore));
  water+=vec3(.32,.28,.19)*smoothstep(.62,.91,rip)*scale;
  gl_FragColor=vec4(mix(water,vec3(.93,.84,.62),smoothstep(13.,83.,dist)*.74),1.);
 }`});
}
// Depth-based lens blur on a half-float scene, with subtle film grain and warm highlights.
export function lens(renderer,scene,cam,water,time){
 const mirrorCam=cam.clone(),mirror=new T.Matrix4(),target=new T.Vector3();
 const rt=new T.WebGLRenderTarget(512,288,{type:T.HalfFloatType});
 const frame=new T.WebGLRenderTarget(1280,720,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(1280,720),samples:0});
 const sun={value:new T.Vector3(-.38,.249,-1).normalize()};
 water.material=waterMaterial(rt.texture,mirror,time,sun);
 const screen=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,2);
 const focus={value:5},px={value:new T.Vector2(1/1280,1/720)};
 const memory=new T.WebGLRenderTarget(1280,720),grade=new T.ShaderMaterial({
  uniforms:{memory:{value:null},amount:{value:-1},px,focus,img:{value:frame.texture},zbuf:{value:frame.depthTexture}},
  vertexShader:`varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`
  uniform float amount; uniform sampler2D memory,img,zbuf; uniform vec2 px; uniform float focus; varying vec2 v;
  ${noise}
  void main(){
    float d=texture2D(zbuf,v).r;
    float z=10.4/(260.-d*259.96);
    float coc=clamp(abs(1.-focus/max(.01,z))*2.05-.08,.0,5.2);
    vec3 c=texture2D(img,v).rgb;
    vec3 acc=c*2.;
    float radius=max(.56,coc)*(.0009259/px.y);
    for(int i=0;i<8;i++){
     float a=float(i)*2.39996;
     acc+=texture2D(img,v+vec2(cos(a),sin(a))*px*radius*sqrt((float(i)+1.)/8.)).rgb;
    }
    c=mix(c,acc*.1,clamp(coc+.39,.4,1.));
    c=max(vec3(0.),c);
    c*=1.-.31*dot(v-.5,v-.5);
    c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);
    c=mix(c,vec3(dot(c,vec3(.23,.68,.09))),.08);
    c=pow(max(c,vec3(0.)),vec3(.469));
    c=c*vec3(1.01,1.005,.975)+vec3(.003,.011,.025)*(1.-c);
    c+=.008*(hash(gl_FragCoord.xy)-.5);
    if(amount>=0.){
      float f=smoothstep(.24*v.x,.76+.24*v.x,amount);
      c=mix(texture2D(memory,v).rgb,c,f)+.035*sin(3.14159*f)*vec3(1.,.86,.56);
    }
    gl_FragColor=vec4(c,1.);
  }`
 });
 screen.add(new T.Mesh(new T.PlaneGeometry(2,2),grade));
 return {sun,resize(w,h,quality=false){
   const samples=quality?4:0;if(frame.samples!==samples){frame.dispose();frame.samples=samples;}
   renderer.setSize(w,h,false);frame.setSize(w,h);memory.setSize(w,h);px.value.set(1/w,1/h);
   rt.setSize(Math.floor(w*.375),Math.floor(h*.375));
  },draw(look,focal,reflect=true,body,pass=0,fade=0){
   focus.value=focal;
   if(reflect){
    mirrorCam.position.copy(cam.position);mirrorCam.position.y=2*L-cam.position.y;
    mirrorCam.up.set(0,-1,0);target.copy(look);target.y=2*L-look.y;mirrorCam.lookAt(target);
    mirrorCam.projectionMatrix.copy(cam.projectionMatrix);mirrorCam.updateMatrixWorld();
    mirror.multiplyMatrices(mirrorCam.projectionMatrix,mirrorCam.matrixWorldInverse);
    water.visible=false;body.visible=false;renderer.shadowMap.autoUpdate=false;
    renderer.setRenderTarget(rt);renderer.render(scene,mirrorCam);water.visible=true;body.visible=true;renderer.shadowMap.autoUpdate=true;
   }
   renderer.setRenderTarget(frame);renderer.render(scene,cam);
   grade.uniforms.memory.value=pass===2?memory.texture:null;
   grade.uniforms.amount.value=pass===2?fade:-1;
   renderer.setRenderTarget(pass===1?memory:null);renderer.render(screen,ortho);
  }};
}
