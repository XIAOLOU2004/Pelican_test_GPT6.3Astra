/**
 * Feilai Feng, a sculpted interpretation of the Budai and 18 arhats relief.
 * Coordinates are metres. The recesses, carving scale and stairs are staged
 * for a traveling camera. No photograph or scan is embedded in the scene.
 * https://commons.wikimedia.org/wiki/File:20090608_Hangzhou_Feilai_Feng_9060.jpg
 * https://www.lingyinsi.org/detail_46_19742.html
 */
import * as T from '../vendor/three.module.js';
import {v,part,put,limb,painter,tau,box} from './shapes.mjs';
const {sin,cos,sqrt,min,max,pow,abs,exp,PI}=Math;
const sat=x=>min(1,max(0,x)),ease=x=>sat(x)**2*(3-2*sat(x));
const sp=(x,p)=>Math.sign(x)*abs(x)**p,gauss=x=>exp(-x*x);
const sides=[-1,1],warm=0xbcb4a2,stone=0xa79f8e,linen=0x968e7c,dark=0x544f45,slit=0x312e25;
const col=(c,k=1)=>new T.Color(c).multiplyScalar(k);
const grain=(x,y,z)=>sin(x*4.1+y*3.36+z)+.5*cos(y*9-x*11+z*3)+.42*sin(25*y+11*x-z*8);
function grid(g,n,m,point,c,wrap=false){
  const a=painter(g,'Rock');
  a.grid(n,m,(u,t)=>{
    const p=point(u,t);
    return [p,typeof c==='function'?c(u,t,...p):c]
  });
  const mesh=a.end();
  if(wrap){
    const q=mesh.geometry.attributes.normal;
    for(let j=0;j<=m;j++){
      const i=j*(n+1),d=v().fromBufferAttribute(q,i).add(v().fromBufferAttribute(q,i+n)).normalize();
      q.setXYZ(i,...d);q.setXYZ(i+n,...d);
    }
  }
  return mesh;
}
function form(g,p,r,c,n=13,m=8,l=1){
  return grid(g,n,m,(u,t)=>{
    const a=(u-.5)*tau,b=(t-.5)*PI,d=sp(cos(b),l);
    const vv=v(r[0]*sp(sin(a),l)*d,r[1]*sp(sin(b),l),r[2]*sp(cos(a),l)*d);
    if(l<.73){
      const f=grain(p[0]+vv.x,p[1]+vv.y,p[2]+vv.z);
      vv.multiplyScalar(1+.169*f);
      vv.z+=.11*sin(17*vv.y+vv.x);
    }
    return vv;
  },(u,t,x,y,z)=>col(c,.72+.31*sin(t*PI*.655)+(l<.73?.278:.083)*grain(x+p[0],y+p[1],z+p[2])),true)
    .translateX(p[0]).translateY(p[1]).translateZ(p[2]);
}
function tube(g,pts,r,c,n=10,m=6){
  const path=new T.CatmullRomCurve3(pts.map(p=>v(...p)));
  const frames=path.computeFrenetFrames(n,false);
  return grid(g,m,n,(u,t)=>{
    const i=Math.round(n*t),w=typeof r==='function'?r(t):r;
    return path.getPointAt(t).addScaledVector(frames.normals[i],w*cos(u*tau))
      .addScaledVector(frames.binormals[i],w*sin(u*tau));
  },c,true);
}
function group(g,x,y,z){
  const a=new T.Group();g.add(a);a.position.set(x,y,z);return a;
}
function head(g){
  const q=group(g,-.592,3.205,-.59);
  q.rotation.set(-.075,-.074,-.082);
  // Continuous facial surface. A broad nose, raised cheeks and compressed
  // eyelids pull the mouth corners back into the rounded jaw.
  const face=(x,y)=>{
    const w=abs(x),e=w-.242;
    return .594*sqrt(max(0,1-(x/.572)**2-(y/.711)**2))
      +.082*gauss(x/.104)*gauss((y-.105)/.197)
      +.136*gauss(x/.147)*gauss((y-.025)/.097)
      +.071*gauss((w-.11)/.064)*gauss((y-.01)/.058)
      +.088*gauss((w-.336)/.147)*gauss((y+.05)/.15)
      +.067*gauss(e/.189)*gauss((y-.247+1.6*e*e)/.073)
      -.041*gauss(e/.146)*gauss((y-.141)/.077)
      +.059*gauss(x/.278)*gauss((y+.412)/.154)
      +.032*gauss(x/.282)*gauss((y+.135)/.083)
      -.026*gauss((w-.152+.74*y)/.025)*gauss((y+.103)/.091);
  };
  grid(q,78,61,(u,t)=>{
    const a=tau*(u-.5),b=(t-.5)*PI,x=.572*sin(a)*cos(b),y=.711*sin(b);
    return v(x,y,cos(a)>0?face(x,y):.594*cos(a)*cos(b));
  },(u,t,x,y,z)=>col(warm,.968+.067*grain(x,y,z)-.31*ease((-.34-y)/.27)-.19*gauss((abs(x)-.23)/.162)*gauss((y-.135)/.087)),true);
  const on=(x,y,z=.012)=>[x,y,face(x,y)+z];
  for(const s of sides){
    const stroke=(a,b,fn,r,c,z=.012)=>tube(q,Array.from({length:10},(_,k)=>{
      const u=k/9;return on(s*(a+u*(b-a)),fn(u),z)
    }),t=>r*(.11+.89*sin(t*PI)**.61),c,15);
    stroke(.071,.434,t=>.161+.061*sin(PI*t)-.038*t,.033,warm);
    stroke(.085,.399,t=>.114+.051*sin(PI*t)-.037*t,.024,dark);
    stroke(.094,.415,t=>.082+.047*sin(PI*t)-.04*t,.026,warm);
    stroke(.082,.432,t=>.219+.079*sin(PI*t)-.053*t,.017,linen);
    stroke(.032,.284,t=>.299+.017*sin(t*PI)+.026*t,.012,linen);
    stroke(.209,.349,t=>-.051-.18*t,.014,linen);
    form(q,on(s*.1,-.018,.009),[.042,.028,.021],dark,10,6).rotation.z=.19*s;
    form(q,[s*.579,-.12,-.01],[.147,.296,.103],stone,14,11).rotation.z=-.132*s;
    form(q,[s*.602,-.07,.072],[.066,.163,.029],dark,12,7);
    tube(q,[[s*.534,.076,.069],[s*.616,.109,.083],[s*.675,.005,.086],[s*.611,-.152,.107],[s*.611,-.331,.078]],.039,warm,12);
    form(q,[s*.612,-.352,.061],[.081,.097,.073],warm);
  }
  function smile(u,t){
    const x=.293*(u*2-1),k=x/.293,w=1-k*k;
    return on(x,-.125+.052*k*k-w*.156*t+.007*cos(2*PI*k)*w,.024)
  }
  grid(q,36,6,(u,t)=>v(...smile(u,t)),(u,t)=>t<.246&&abs(u-.5)<.35?0xbeb7aa:slit);
  for(const a of [0,1])tube(q,Array.from({length:17},(_,k)=>smile(k/16,a)),t=>(.007+(a?.045:.018)*sin(t*PI)),a?warm:linen,24,7);
  tube(q,Array.from({length:15},(_,i)=>on(.361*(i/7-1),-.494+.116*(i/7-1)**2)),t=>.033*sin(t*PI),stone,18);
}
function budai(g){
  const q=group(g,0,1.493,-.452);
  head(q);
  form(q,[-.553,2.748,-.634],[.679,.534,.521],stone,22,14);
  form(q,[-.252,1.906,-.791],[1.876,.835,.642],linen,32,20,.79);
  // Exposed chest flows into the full belly. Navel and chest folds are
  // displaced directly from the skin surface.
  const profiles=[[.61,.227,-.59,.63,.39],[.784,.348,-.439,1.053,.71],[1.144,.422,-.374,1.142,.907],
    [1.408,.313,-.403,1.147,.918],[1.719,.116,-.489,1.08,.802],[1.918,-.087,-.623,1.258,.81],
    [2.113,-.148,-.657,1.29,.826],[2.344,-.241,-.693,1.344,.763],[2.531,-.318,-.714,1.263,.669],[2.683,-.45,-.734,.855,.398]];
  grid(q,56,40,(u,t)=>{
    const i=t*9,j=min(8,i|0),[y,x,z,w,d]=profiles[j].map((a,k)=>a+(profiles[j+1][k]-a)*(i-j));
    const a=tau*(u-.5),xx=x+w*sin(a),k=gauss((xx-.671)/.087)*gauss((y-1.126)/.057);
    return v(xx,y,z+cos(a)*(d+.106*gauss((abs(xx+.193)-.657)/.312)*gauss((y-2.128)/.191)-.113*k));
  },(u,t,x,y,z)=>col(warm,.789+.181*sin(t*PI)+.067*grain(x,y,z)-.212*gauss((y-.76)/.183)),true);
  form(q,[.671,1.126,.427],[.046,.039,.056],dark);
  // Open robe and layered hems. Viewer-left hand rests on the tied sack.
  for(const s of sides){
    for(let j=0;j<3;j++){
      const w=j*.087;
      tube(q,[[s*1.21-.34,2.638,-.674],[s*1.191-.188,2.318,-.135],[s*(1.141+w),1.737,.109],
       [s*(1.17+w)+.163,1.083,.267],[s*.959+.289,.823-w,.323],[.299,.788-w,.391]],
        t=>.041+.056*sin(t*PI),j===0?stone:j===1?0x797264:linen,23,8);
    }
  }
  form(q,[-2.389,.259,-.335],[1.336,.431,.994],0x938976,18,8,.683);
  form(q,[-1.60,.758,-.647],[1.151,.711,.826],linen,15,9,.887);
  form(q,[-2.084,1.039,.009],[1.209,.566,.644],0x928c72,28,14,.766).rotation.z=-.161;
  for(let i=0;i<6;i++)tube(q,[[-2.094,1.52,.262],[-2.712,1.434,.375],[-2.976,1.274+.071*i,.412-.101*i],[-3.297,1.175+.104*i,.284-.129*i]],.059,linen,7);
  form(q,[-3.082,1.434,.076],[.186,.177,.313],stone);
  tube(q,[[-1.131,2.271,-.764],[-2.23,2.362,-.528],[-2.463,2.147,-.179],[-2.389,1.624,.236]],t=>.387-.162*t,stone,22,16);
  for(let i=0;i<4;i++)tube(q,[[-1.667-.141*i,2.609,-.661],[-1.575-.154*i,2.481,-.232],[-1.451-.153*i,2.14,-.143],[-1.444-.125*i,1.819,-.247]],.061,linen,10);
  form(q,[-2.284,1.562,.337],[.411,.237,.242],stone,20,11).rotation.z=-.29;
  for(let i=0;i<4;i++){
    const x=-2.576+i*.174;
    tube(q,[[x,1.568,.408],[x+.044,1.427,.553],[x+.069,1.206+.033*abs(i-2),.632],[x+.083,1.132+.029*abs(i-2),.612]],t=>.084*(1-.241*t),stone,9,8);
    form(q,[x+.078,1.145+.029*abs(i-2),.614],[.061,.067,.062],stone,8,6);
  }
  tube(q,[[-2.091,1.592,.414],[-1.923,1.471,.436],[-1.779,1.467,.421]],.075,stone);
  // Bent left knee and a loop of beads wound through the curled fingers.
  form(q,[1.457,.965,-.427],[.681,.979,.685],linen,24,17);
  tube(q,[[.972,2.246,-.93],[1.718,2.023,-.723],[2.139,1.615,-.432],[2.106,1.272,.041]],t=>.391-.178*t,stone,22,15);
  for(let i=0;i<5;i++)tube(q,[[1.172+.14*i,2.568-.099*i,-.839],[1.289+.137*i,2.381-.091*i,-.372],[1.183+.127*i,2.154-.09*i,-.218],[1.166+.145*i,1.998-.095*i,-.227]],.073,i%2?stone:linen,10);
  form(q,[2.147,1.163,.154],[.226,.281,.211],stone);
  for(let i=0;i<4;i++)tube(q,[[2.264,1.291-.091*i,.171],[2.206,1.318-.097*i,.337],[2.054,1.281-.103*i,.309]],.056,stone,7);
  for(let i=0;i<4;i++)tube(q,[[1.246,.557-i*.104,.302],[1.531,.828-i*.116,.349],[1.667,1.05-i*.072,.306],[1.712,1.576-i*.052,.032]],.053,stone,10);
  form(q,[-.042,.346,.09],[1.009,.454,.68],linen,26,16,.796);
  form(q,[1.251,.239,.252],[.653,.227,.347],stone,22,12).rotation.z=-.201;
  for(let i=0;i<5;i++)form(q,[1.765-i*.051,.138,.409+.042*i],[.14-i*.009,.086,.075],stone,9,6);
  const beads=new T.CatmullRomCurve3([[2.126,1.168,.345],[2.112,.546,.429],[1.703,.133,.682],[.805,.151,.766],[.578,.694,.471],[1.129,.755,.406],[2.126,1.168,.345]].map(p=>v(...p)));
  for(let i=0;i<37;i++)form(q,[...beads.getPointAt(i/37)],[.072,.072,.072],i%3?stone:linen,8,5);
}

function arhat(g,x,y,z,n,s){
  const q=group(g,x,y,z),h=1.255+.36*sin(n*2.63),w=.45+.05*cos(n);
  q.rotation.y=-s*(.451+.662*sin(n*2.11));
  const m=group(q,0,h+.519,.028);m.rotation.set(.088*cos(n),-.316*s,.185*cos(3.7*n));
  form(m,[0,0,0],[.259,.339,.249],stone,12,9);
  form(m,[0,-.028,.217],[.06,.089,.074],stone,7,4);
  for(const t of sides){
    form(m,[t*.25,-.053,.013],[.051,.102,.052],linen,6,4);
    tube(m,[[t*.039,.037,.244],[t*.117,.047,.218],[t*.181,.014,.168]],.015,dark,4,4);
    tube(m,[[t*.031,.095,.237],[t*.102,.119,.215],[t*.181,.078,.162]],.024,stone,4,4);
  }
  tube(m,[[-.103,-.147,.206],[0,-.17,.215],[.103,-.141,.206]],.015,dark,4,4);
  if(n%3===1)form(m,[0,-.232,.081],[.18,.212,.167],linen,9,5);
  form(q,[0,h+.202,0],[.162,.311,.154],stone,8,5);
  grid(q,15,9,(u,t)=>{
    const a=tau*u,r=w*(.912+.126*cos(5*t)-.677*t**9)+.039*sin(7*a+5*t);
    return v(r*sin(a),t*(h+.321),r*.855*cos(a));
  },(u,t)=>col(linen,.85+.214*cos(7*tau*u+t*5)),true);
  form(q,[0,.268,.162],[.588,.341,.452],stone,11,6);
  for(const t of sides){
    tube(q,[[t*.187,h+.251,0],[t*.419,h-.049,.114],[t*.435,h-.453,.273],[t*.106,.717+.225*sin(n),.452]],u=>.146+.083*sin(u*PI),linen,8,6);
    form(q,[t*.098,.737+.225*sin(n),.461],[.113,.119,.094],stone,7,4);
    tube(q,[[t*.219,h+.246,.165],[t*.155,h+.038,.342],[-t*.267,h-.373,.361]],.046,stone,6,4);
  }
  if(n%4===1)tube(q,[[-.233,h+.945,-.11],[-.434,h+.28,-.113],[-.198,h*.51,.017]],.064,linen,7,5);
}
function surface(x,y){
  const a=abs(x+.27),j=.207*sin(2*x-.28*y)+.118*sin(3.24*x+1.57*y);
  const height=5.394+1.136*gauss(x/4.11)+j+.229*cos(.68*x);
  const cave=ease((height-y)/.953)*ease((y-1.159)/.56)*ease((13.847-a)/1.425);
  const crack=sin(x*.946+.473*cos(1.72*y)+y*.346);
  const rip=sin(y*2.883+.643*sin(x*.896)+.356*cos(3.1*x));
  const shelf=3.17-2.17*ease((15.812-y)/6.16);
  const z=-.88-.391*sin(x*.72)-.291*cos(y*1.76+.55*sin(x))+.32*crack+.18*rip-.221*gauss(crack*9)
    -.569*ease((y-7)/4)-shelf*ease((y-10)/6)+.385*j+.117*grain(x,y,0)+.132*sin(29*x+43*y);
  const arch=pow(abs((abs(x)-16.442)/1.638),2.3)+pow(abs((y-1.319)/2.583),2);
  return [z-(z+2.808-.178*rip)*cave-3.669*ease((1.128-arch)*2),cave,arch];
}
function cliff(g){
  let k=319249;
  const rand=()=>((k=Math.imul(1664525,k)+1013904223>>>0)/4294967296);
  grid(g,202,89,(u,t)=>{
    const x=(2*u-1)*19+.107*(rand()-.5),y=t*(15.236+.538*cos(6*u*PI)+.33*sin(9*tau*u))+.09*(rand()-.5);
    return v(x,y,surface(x,y)[0]);
  },(u,t,x,y,z)=>{
    const [a,c,d]=surface(x,y),noise=grain(x,y,z);
    const moss=ease((sin(2.55*x+3.97*y)+cos(3*y+x)+.27*noise-1.19)*1.76);
    return new T.Color(0x939083).lerp(new T.Color(0x4a5f31),moss*.86).multiplyScalar((.802+.157*noise+.158*sin(x+3*y)+.117*sin(18*x+13*y))*(1-.627*c)*(1-.943*ease(1.24-d)));
  });
  for(let i=0;i<121;i++){
    const x=rand()*37-18.5,y=i<60?.937*rand():6.849+7.181*rand(),z=surface(x,y)[0];
    if(y<1&&abs(x)>14.05)continue;
    const w=.34+rand()*1.404;
    const rock=form(g,[x,y,z-.545],[w,.229+rand()*.727,w*.657],i%8?0x828074:0x637041,8,5,.67);
    rock.rotation.set(rand()*.51,rand()*.53,rand()*.7-.35);
  }
  for(const s of sides){
    for(let i=0;i<9;i++){
      const x=s<0?-3.981-1.111*i:2.675+1.21*i,y=1.737+.354*sin(i*1.364+s),z=-1.359+.369*cos(i*4+s);
      arhat(g,x,y,z,i+(s<0?9:0),s);
      form(g,[x,y-.231,z-.203],[1.101,.349,1.476],0x878477,11,6,.637);
      form(g,[x,y*.422,z-.41],[1.055,y*.597,1.633],0x766f62,10,6,.632);
    }
    for(let i=0;i<8;i++){
      const h=.158*(i+1);
      box(g,v(s*(15.43-i*.27),h*.5,.088),.287,h,1.966,0x908e80);
    }
    for(let i=0;i<4;i++)box(g,v(s*(13.2+i*.916),.096*(i+1),.793),.933,.19*(i+1),1.224,0xa9a794);
  }
  form(g,[-.433,.542,-1.089],[3.81,.935,1.862],0x8b826d,26,10,.631);
  form(g,[-.437,1.197,-.995],[3.727,.294,1.581],0x9e9688,27,7,.581);
  budai(g);
  foliage(g,rand);
}
function foliage(g,rand){
  for(let i=0;i<82;i++){
    const x=rand()*37.26-18.63,y=(i<34?5.8+1.2*gauss(x/4):8.45+rand()*5.06),length=.499+rand()*2.284;
    if(y<7&&abs(x)<2)continue;
    const z=surface(x,y+.566)[0]+.147;
    const pick=t=>v(x+.246*sin(4*t+i)-.115*t,y+.65-length*t,z+.477*sin(2.6*t)+.132*sin(5*t));
    tube(g,Array.from({length:7},(_,j)=>[...pick(j/6)]),.019,0x504528,7,4);
    for(let j=0;j<16;j++){
      const p=pick(rand()),s=j%2?1:-1,h=.078+.154*rand();
      grid(g,2,2,(u,t)=>{
        const w=sin(t*PI)*h*(u-.5);
        return v(p.x+s*(h*t+.404*w),p.y-.803*h*t+w,p.z+h*t*.689+.04*sin(PI*u));
      },[0x425b28,0x697e34,0x99a546,0x789741,0x4c7030][j%5]);
    }
  }
}

function tower(g){
  const ring=(y,h,r,w,c)=>put(g,new T.CylinderGeometry(w,r,h,6,1),c,v(0,y+h*.5,0)).rotateY(PI/6);
  ring(0,.158,1.766,1.766,linen);
  ring(.158,.167,1.583,1.583,stone);
  ring(.325,.123,1.466,1.302,linen);
  let y=.448;
  for(let level=0;level<7;level++){
    const r=1.15-level*.091,h=level===0?1.404:.652-.033*level,w=r*.866;
    if(level)ring(y,h,r,r*.974,0x898779);
    for(let j=0;j<6;j++){
      const q=group(g,0,y,0);q.rotation.y=j*PI/3;
      if(!level){
        for(const s of sides){
          box(q,v(s*.469,.666,w-.119),.235,1.349,.25,stone);
          grid(q,10,2,(u,t)=>v(s*.378*cos(PI*u/2),.871+.36*sin(PI*u/2)+t*(.53-.36*sin(PI*u/2)),w),stone);
        }
        tube(q,Array.from({length:13},(_,i)=>[.369*cos(PI*i/12),.87+.366*sin(PI*i/12),w-.078]),.103,stone,12,5);
      }else{
        box(q,v(0,h*.5,w),r*.547,h*.89,.029,0x736e60);
        for(const s of sides)box(q,v(s*r*.331,h*.5,w),.059,h,.078,stone);
        if(level>=3){
          form(q,[0,.381*h,w+.034],[.128,.149,.049],stone,7,4);
          form(q,[0,.717*h,w+.038],[.079,.081,.041],stone,7,4);
        }
      }
      box(q,v(0,h-.045,w),r,.063,.107,stone);
    }
    y+=h;
    for(const [a,b,c,d] of [[.063,1,1.119,linen],[.068,1.12,1.212,stone],[.091,1.213,1.213,0x716f62],[.137,1.214,.874,0x918e7d]]){
      ring(y,a,r*b,r*c,d);y+=a;
    }
  }
  for(const [h,r,w,c] of [[.104,.506,.433,stone],[.142,.371,.28,linen],[.118,.347,.369,stone],[.194,.306,.145,linen],[.284,.152,.026,stone]]){
    ring(y,h,r,w,c);y+=h;
  }
}
export function buildFeilai(){
  const g=new T.Group();g.name='Feilai';
  cliff(part(g,'FeilaiCliff'));const pagoda=part(g,'LigongPagoda');tower(pagoda);pagoda.scale.y=.95;
  return g;
}

