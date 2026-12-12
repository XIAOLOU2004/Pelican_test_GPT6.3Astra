/**
 * 《水光随行》  An original score in D / B minor.
 *
 * 96 bpm, 27 bars, 4/4. Each three-bar stanza travels twelve beats, with
 * pickups, sustained voices and one continuous stereo room across the cuts.
 * The clock is in samples. No samples, browser audio context or external
 * instruments are required. All performance variations have a fixed seed.
 */
const sr=48000, N=3240000, beat=30000, tau=2*Math.PI;
const {sin,cos,sqrt,max,min,exp,abs,round,PI}=Math;
const sat=x=>max(0,min(1,x));
const ease=x=>{x=sat(x);return x*x*(3-2*x)};
const hz=n=>440*2**((n-69)/12);
const L=8192,M=L-1,F=L/sr;
const sine=Float32Array.from({length:L},(_,i)=>sin(i*tau/L));
const wave=t=>sine[(t|0)&M];
const buf=n=>new Float32Array(n);

// The plucked and struck instruments have independent modes, each with its
// own radiation loss. beta models string stiffness. Shorter, brighter attacks
// and a deeper bridge notch distinguish the lute from the long zither.
const strings={
  zheng: [15,.000079,.134,1.50,.74,.143,.005,.68],
  pipa:  [18,.000036,.092,1.93,1.95,.196,.0025,.71],
  piano: [16,.000183,.213,1.74,.69,.197,.0042,.89],
  bass:  [10,.000104,.232,1.96,1.12,.61,.013,1.06],
  pizz:  [13,.000047,.193,1.69,3.96,.39,.008,.85],
  harp:  [10,.000065,.173,1.79,.65,.196,.006,.83]
};
const spectra={
  di:[1,.227,.138,.066,.044,.042,.033,.017,.018,.013,.012],
  hu:[1,.703,.342,.293,.218,.168,.212,.139,.124,.074,.082,.059,.045,.036,.029,.021],
  reed:[1,.543,.357,.337,.146,.139,.067,.052,.035,.025],
  cello:[1,.88,.54,.29,.26,.16,.154,.11,.067,.042,.038,.043,.033,.023,.022,.018],
  silk:[1,.544,.32,.219,.145,.102,.082,.052,.047,.029,.031,.024,.021,.015],
  soft:[1,.331,.128,.097,.051,.037,.019,.013]
};

export function compose(){
  const left=buf(N),right=buf(N),throwsL=buf(N),throwsR=buf(N);
  let seed=28789519;
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const white=()=>2*rand()-1;
  const pan=x=>[sqrt(.5-.5*x),sqrt(.5+.5*x)];
  // Long-wave fluctuations are shared by each instrumental section.
  const at=b=>max(0,round(b*beat+sr*(.009*sin(1.42*b)+.005*sin(.64*b)+.006*white())));
  const modes=buf(sr*5);
  function pluck(kind,b,n,d,vol,pos,bend=0){
    const [count,beta,pick,fall,loss,air,attack,trim]=strings[kind];
    const hammer=kind==='piano',bass=kind==='bass',lute=kind==='pipa';
    const [l,r]=pan(pos);
    const start=at(b),dur=round(beat*d),release=round(sr*(bass?.093:hammer?.183:.232));
    const len=min(N-start,dur+release,modes.length);
    if(len<1)return;
    modes.fill(0,0,len);
    const f=hz(n+.024*white()),position=pick+.014*white(),strength=vol*trim*(1+.058*white());
    const damping=loss*(f/290)**.21;
    const multi=hammer&&n>46;
    const s=rand()*L;
    const h=min(count,Math.floor(8400/f));
    for(let k=1;k<=h;k++){
      // Initial string displacement with a soft contact at the plectrum.
      const harmonic=sin(position*PI*k)/sin(position*PI)/k**fall;
      const f0=k*f*F*sqrt(1+beta*k*k);
      const bridge=hammer?.948+.11*exp(-(((f*k-746)/345)**2)):1+.192*sin(k*f*.0103)+.126*cos(k*f*.0041);
      const a=harmonic*bridge*(1+.082*white())*exp(-(k-1)*.018);
      const lossK=damping+air*(k-1)**1.33;
      const steps=min(len,round(sr*(5.6+Math.log(max(.012,abs(a))))/lossK));
      const leak=exp(-lossK/sr),offset=s*k+white()*401;
      const twin=(multi&&k<6)||(kind==='zheng'&&k<4);
      const detune=F*(.55+.47*rand())*k**.62;
      let y=a,ph=offset;
      if(bend){
        const amount=(2**(bend/12)-1)*f0;
        for(let i=0;i<steps;i++){
          ph+=f0+amount*ease((i-3800)/5020)*ease((dur-i)/7000);
          modes[i]+=y*wave(ph);y*=leak;
        }
      }else if(twin){
        let ph2=offset+white()*860;
        for(let i=0;i<steps;i++){
          modes[i]+=y*(.675*wave(ph)+.325*wave(ph2));y*=leak;ph+=f0;ph2+=f0+detune;
        }
      }else{
        for(let i=0;i<steps;i++){modes[i]+=y*wave(ph);y*=leak;ph+=f0}
      }
    }
    // A brief fingernail/hammer transient excites the instrument body.
    let f1=0,f2=0;
    const send=kind==='bass'?.05:kind==='zheng'?.43:.31;
    for(let i=0;i<len;i++){
      let x=modes[i];
      if(i<4900){
        const noise=white();f1+=.327*(noise-f1);f2+=.048*(f1-f2);
        x+=(f1-f2)*(lute?.36:hammer?.179:bass?.07:.207)*(1-i/4900)**5;
        if(hammer)x+=(1.7*f2+.304*wave(i*.0152*L))*(1-i/4900)**4;
      }
      x*=strength*min(1,i/(sr*attack))*ease((len-i)/release);
      const j=i+start;
      left[j]+=x*l;right[j]+=x*r;throwsL[j]+=x*l*send;throwsR[j]+=x*r*send;
    }
  }

  // Table pairs represent a relaxed and a pressed bow / air column. A small
  // moving blend keeps tone and pitch coupled. Vowel-like body resonances
  // depend on absolute frequency, so low notes do not just slow the same wave.
  const tables=new Map();
  function table(kind,n){
    const key=kind+':'+n;
    if(tables.has(key))return tables.get(key);
    const dark=buf(L),change=buf(L),f=hz(n),s=spectra[kind];
    const bowed=kind==='hu'||kind==='cello'||kind==='silk';
    for(let k=1;k<=s.length;k++){
      const h=f*k;
      if(h>8250)break;
      const formant=bowed?.81+.44*exp(-(((h-509)/210)**2))+.42*exp(-(((h-2140)/810)**2)):1;
      const offset=round(2480*sin(k*17.68+f*.03));
      const base=s[k-1]*formant/(1+(h/5700)**2),dim=1/(1+.213*(k-1));
      for(let j=0;j<L;j++){
        const x=base*wave(k*j+offset);dark[j]+=x*dim;change[j]+=x*(1.14-dim);
      }
    }
    const pair=[dark,change];tables.set(key,pair);return pair;
  }
  function voice(kind,b,n,d,vol,pos,slide=0,style=1,detune=0){
    const flute=kind==='di',reed=kind==='reed',solo=kind==='hu',pad=kind==='soft';
    const [l,r]=pan(pos),[a,h]=table(kind,n);
    const begin=at(b),air=flute?.209:reed?.041:solo?.171:.069;
    const freq=F*hz(n+detune+.024*white()),shift=2**(slide/12)-1;
    const rate=(5.33+.59*white())*F,phase=rand()*L;
    const frag=round(d*beat),rel=round(sr*(flute?.093:pad?.40:reed?.137:solo?.16:.24));
    const attack=min(.45*frag,sr*(flute?.070:pad?.238:solo?.087:reed?.069:.157)*style);
    const len=min(frag+rel,N-begin);
    const wobble=(flute?.0073:reed?.0014:solo?.0105:pad?.003:.0074)*(1+.21*white());
    const gain=vol*(.996+.042*white())*(solo||kind==='cello'?.83:1);
    const send=flute?.511:reed?.346:pad?.625:.467;
    let p=rand()*L,w=phase,u=0,v=0,k=0,amp=0,brite=0,inc=0,edge=0;
    for(let i=0;i<len;i++){
      // Update the player's slow controls at 1.5 kHz.
      if(!(i&31)){
        const t=i/sr;
        const tail=ease((len-i)/rel);
        const breath=flute?.81+.19*ease((frag-i)/9850):1;
        const pressure=ease(i/attack)*tail*breath;
        const swell=.738+.187*sin(PI*min(1,i/frag))+.071*wave(w*.56)+.065*wave(i*.26+phase);
        const grow=ease((t-.051)/.27);
        w+=32*rate*(1+.062*wave(.258*i));
        const vibrato=wave(w)*grow;
        const scoop=shift*ease(1-t/(.119*style+.032));
        inc=freq*(1+vibrato*wobble+scoop+.00156*wave(i*.443+phase)-.0032*(1-pressure));
        amp=gain*pressure*(swell+.041*vibrato);
        brite=.103+.719*pressure*swell+.071*vibrato;
        edge=air*(.741+2.14*ease(1-t/.142));
      }
      p+=inc;
      const idx=(p|0)&M;
      k+=.027*(white()-k);
      u+=.37*(white()-u);v+=.108*(u-v);
      const sample=(a[idx]+h[idx]*brite)*(1+.156*k)+edge*(u-v);
      const y=sample*amp,j=begin+i;
      left[j]+=l*y;right[j]+=r*y;throwsL[j]+=l*y*send;throwsR[j]+=r*y*send;
    }
  }

  // Melody starts on the fifth, reaches through the second to the third
  // and folds back through B. Later answers change its ending and register.
  // Each tuple is local beat, MIDI pitch, length, accent, optional scoop.
  const song=[
    ['di',[
      [1.42,69,.49,.80,-.45],[2,71,.63,.92],[2.73,74,1.08,1.01,-.73],
      [3.85,76,.55,.85],[4.48,78,1.13,1.03,-.91],[5.65,76,.26,.75],
      [5.98,74,.83,.91],[7.15,71,1.31,.91,-.37],[8.58,69,.374,.72],
      [9.07,67,.755,.83],[9.94,69,1.15,.95,-.48]
    ]],
    ['di',[
      [-.38,66,.288,.72],[0,69,.762,.94],[.97,71,.339,.81],[1.46,74,1.3,1.01,-.55],
      [2.95,71,.239,.6],[3.2,69,.235,.67],[3.55,66,.408,.81],[4,64,1.266,.98,-.32],
      [5.57,67,.414,.85],[6.06,71,1.18,.89,-.8],[7.195,69,.32,.77],
      [7.76,67,.797,.81],[8.622,66,.314,.7],[9,64,1.26,.85,-.494]
    ]],
    ['hu',[
      [-1.01,57,.42,.63],[-.52,59,.44,.76],[0,62,1.359,.98,-1.12],[1.41,64,.46,.79],
      [1.93,66,1.5,1.02,-.76],[3.54,69,.38,.86],[4,71,1.049,.86,-1.45],
      [5.041,69,.406,.81],[5.54,64,1.26,.99,.32],[6.99,66,.37,.77],
      [7.469,62,.42,.796],[8,59,1.41,.96,-1.27],[9.5,62,.425,.86],[10,64,1.26,.899,-.48]
    ]],
    ['zheng',[
      [-.48,69,.84,.71],[0,71,1.38,.97,.56],[1.45,74,.73,.9],[2,78,.7,.88],
      [2.52,76,.79,.75],[3.013,74,1.14,.75],[3.49,71,.68,.65],[4,69,1.31,1],
      [5.456,66,.68,.82],[6,64,.69,.79],[6.549,66,.92,.716],
      [7,69,.672,.942],[7.52,71,1.01,.793],[8,67,1.47,.89,.68],[9.69,64,1.81,.877]
    ]],
    ['di',[
      [-1.17,66,.51,.754],[-.58,69,.44,.79],[0,71,2.035,.936,-.584],
      [2.263,74,.181,.57],[2.47,76,.43,.78],[3,74,1.628,.928,.4],
      [4.952,71,.42,.796],[5.5,69,.414,.746],[6,67,1.57,.86,-.43],
      [7.934,66,.951,.733],[9.006,64,1.59,.83,-.29]
    ]],
    ['piano',[
      [-.63,66,.69,.72],[0,69,1.14,.98],[.968,71,.756,.86],[1.48,74,1.42,1.022],
      [2.975,76,.698,.78],[3.526,78,1.11,.93],[4.086,79,.610,.86],
      [4.583,76,.873,.81],[5.049,71,1.223,.951],[6.46,74,.624,.82],
      [7,71,.757,.803],[7.521,67,.598,.67],[8,69,1.743,.937],[9.721,66,.792,.72],[10.41,64,.96,.749]
    ]],
    ['reed',[
      [-.496,62,.431,.671],[0,66,.824,.9],[.917,69,.381,.8],[1.435,71,.388,.845],
      [1.95,74,1.173,.899],[3.278,71,.609,.82],[4,69,.673,.973],[5.031,66,.427,.677],
      [5.52,64,.362,.67],[5.987,66,.804,.866],[7.014,69,.74,.899],
      [7.978,67,1.116,.856],[9.145,66,.264,.716],[9.446,64,1.084,.923]
    ]],
    ['piano',[
      [-.964,66,.6,.691],[-.542,69,.571,.731],[0,71,1.197,.97],[.98,74,.642,.86],
      [1.47,76,.637,.915],[2,78,1.28,.904],[3.271,76,.47,.806],[3.733,74,.812,.856],
      [4.503,73,.652,.749],[5,69,1.136,.927],[6.435,71,.76,.822],
      [7.02,73,.77,.852],[7.52,76,.67,.8],[8,74,1.084,1],[9,71,.58,.845],
      [9.529,69,.562,.833],[10,76,1.192,.987]
    ]],
    ['di',[
      [-.85,69,.329,.75],[-.464,71,.393,.82],[0,74,1.31,.967,-.409],
      [1.473,76,.428,.81],[2,78,1.28,1.023,-.652],[3.434,81,.384,.8],
      [4,83,.924,.825,-.453],[4.96,81,.397,.722],[5.45,78,.442,.81],
      [5.984,76,1.026,.896,-.391],[7.242,69,.525,.716],[8.03,74,2.058,.923,-.36]
    ]]
  ];
  const level=[.883,.944,.966,.933,.814,.882,.917,.991,.999];
  for(let k=0;k<song.length;k++){
    const [inst,notes]=song[k];
    for(const [b,n,d,accent,glide=0] of notes){
      const t=k*12+b,g=accent*level[k],smooth=d>.655?1:.66;
      if(inst==='piano'||inst==='zheng'){
        pluck(inst,t,n,d+.42,.253*g,-.044,glide);
        if(k===5)voice('reed',t+.046,n-12,.763*d,.073*g,.211,0,.834);
      }else{
        const gain=inst==='di'?.217:inst==='hu'?.215:.199;
        voice(inst,t,n,d,gain*g,-.041,glide,smooth);
      }
      if(k===3&&d>.83)voice('hu',t+.097,n-12,.844*d,.125*g,.156,-.49,1.26);
      if(k===1&&d>.8)pluck('pipa',t+.026,n-12,1.22,.144*g,.198);
      if(k===6)pluck('pizz',t-.01,n-12,.74,.122*g,.29);
      if(k>=7){
        voice('silk',t+.025,n-12,d,.124*g,-.267,-.21,smooth,-.048);
        voice('silk',t+.012,n-12,d,.102*g,.229,0,smooth,.065);
        if(k===8)pluck('piano',t+.035,n-12,1.31,.139*g,.114);
      }
    }
  }

  // Bass then four independent inner parts. Keep common tones and let the
  // lower strings carry the line across chapter boundaries. A beat count of
  // two lets a suspended chord turn into a dominant before the next verse.
  const harmony=[
    [4,38,50,57,64,66],[4,35,47,54,62,69],[2,31,50,55,62,71],[2,33,52,57,61,64],
    [4,42,50,57,62,69],[4,40,47,55,62,66],[2,33,52,57,62,66],[2,33,49,55,61,64],
    [4,35,47,54,62,66],[4,33,52,57,61,66],[2,31,50,55,59,66],[2,33,52,57,62,64],
    [4,31,50,55,59,66],[4,42,50,57,62,69],[2,40,52,55,59,67],[2,33,52,57,61,64],
    [4,35,47,54,62,69],[4,31,50,55,59,66],[2,42,50,57,62,66],[2,33,52,57,61,64],
    [4,35,47,54,62,69],[4,40,47,55,62,67],[2,33,50,57,62,66],[2,33,52,55,61,64],
    [4,38,50,57,62,66],[4,42,49,54,61,69],[2,31,50,55,59,66],[2,33,52,57,61,64],
    [4,35,47,54,62,66],[4,33,52,57,61,66],[2,31,50,55,59,66],[2,33,52,55,61,64],
    [4,38,50,57,62,66],[2,31,50,55,59,66],[2,33,52,55,61,64],[4,38,50,57,64,66]
  ];
  const patterns=[
    [[0,0],[.819,1],[1.24,2],[2.461,3],[3.428,1]],
    [[0,1],[.511,2],[1.016,3],[1.715,2],[2.34,0],[3,1],[3.482,2]],
    [[0,0],[.748,1],[1.526,3],[2,2],[2.775,1],[3.462,2]],
    [[0,0],[.514,1],[1.25,2],[1.772,3],[2.529,0],[3.055,2],[3.56,1]]
  ];
  let t=0;
  for(const [d,bass,...notes] of harmony){
    const k=Math.floor(t/12),measure=Math.floor(t/4),end=t===104;
    const g=level[k],cresc=t<12?.44+t*.035:1;
    const whole=end?2.753:d;
    // Cellos lean right, violas left. The broad pad comes in at the lake's
    // moonlit turn, making room for the accordion and the felt piano.
    voice('cello',t,bass+12,whole-.134,.073*g*cresc,.309,0,1.324);
    for(let i=1;i<4;i++){
      const strength=[.034,.041,.051,.047,.046,.037,.042,.053,.06][k]*g*cresc;
      const pan=[0,.563,-.537,-.35][i],note=notes[i];
      voice(i===1||k===4?'soft':'silk',t+.015*i,note,whole-.17,strength,pan,0,1.308,-.067);
      if(k>1)voice('soft',t+.047,note,whole-.107,.776*strength,-pan,0,1.096,.066);
      if(k>=7)voice('silk',t+.086,note,whole-.128,.61*strength,-pan*.78,0,1.043,.109);
    }
    pluck('bass',t,bass,whole-.13,.142*g,.013);
    if(k>0&&d===4&&!end)pluck('bass',t+(k>=6?2.488:2.728),bass+7,1.1,.084*g,.047);
    if(k>=5||t===0){
      for(let j=0;j<3;j++)pluck(k<5?'zheng':'piano',t+.043*j,notes[j],whole-.042*j,.094*g,-.3+.16*j);
    }
    const inst=['zheng','pipa','pipa','pipa','harp','piano','pizz','piano','zheng'][k];
    if(!end)for(const [off,i] of patterns[(measure+k+(t%4?2:0))%4]){
      if(off>=d-.062)continue;
      const local=off>.2?off:off+.08;
      const pos=i%2?.469:-.411;
      const accent=off<.2?1:off>=1&&off<1.3?.935:.808;
      pluck(inst,t+local,notes[i],min(d-off+.15,1.67),.138*g*accent,pos);
      if(k>=7&&i<3)pluck('pizz',t+local+.091,notes[i]+12,.707,.052*g,-pos);
    }
    t+=d;
  }

  // Small improvised answers in the breathing spaces of the theme.
  const rolls=[
    [.055,[50,57,64,69,74],.161,.147],
    [11.15,[62,64,66],.131,.097],
    [22.561,[76,74,71,69],.113,.103],
    [35.163,[62,64,69,71],.151,.119],
    [46.197,[79,78,76,74,71,69],.103,.086],
    [57.847,[59,62,64,69,71],.124,.083],
    [70.816,[57,64,69,73],.124,.079],
    [82.636,[64,66,69,71],.114,.117],
    [94.57,[57,64,69,71,74],.077,.115],
    [104.025,[50,57,62,66,69,74],.089,.153]
  ];
  for(const [b,group,gap,amp] of rolls){
    group.forEach((n,i)=>pluck('zheng',b+gap*i,n,min(2.78,108-b-gap*i),amp,.48-.82*i/group.length));
  }
  for(const [b,n,d] of [[6.46,62,1.36],[19.566,59,1.52],[27.01,69,1.21],[32.98,71,1.06],[51.774,66,.97]]){
    for(let j=0;j<d*7;j++){
      pluck('pipa',b+j*.1421,n,.64,.057*(.65+.39*sin(j*PI/(7*d)))*(j%2?.81:1),.419);
    }
  }
  // Cantabile inner response to the reed phrase and the two final swells.
  for(const [b,n,d] of [[8.56,55,1.36],[10.1,57,1.21],[16,55,2.65],[18.89,59,.79],
    [29.03,57,1.37],[30.52,54,1.41],[32,55,1.73],[34,57,1.62],
    [44,59,1.32],[45.63,57,1.42],[47.14,54,1.76],[49,57,1.91],[52,55,2.54],
    [68.06,54,1.28],[69.49,57,1.96],[73.46,54,2.23],[76.08,57,2.885],
    [80,55,1.46],[82,57,1.4],[86.05,59,1.643],[88,57,2.02],[90.16,54,1.495],
    [92,55,1.743],[94.02,57,1.688],[96,54,1.55],[97.63,57,1.91],[100,59,1.6],
    [102,57,1.73],[104,62,2.46]]){
    voice('cello',b,n,d,.065,.417,-.37,1.18,.031);
  }

  // Skin, frame, brushed snare and shaken seed pods. No sampled percussion.
  function percussion(b,type,g,p){
    const low=type==='frame'||type==='kick',clap=type==='brush',swish=type==='lift';
    const [l,r]=pan(p),len=round(sr*(low?.476:clap?.279:swish?1.562:.164));
    const start=at(b),pitch=(type==='kick'?62:clap?187:91)*(1+.052*white());
    const tone=F*pitch;
    let u=0,a=0,f=0,y=0;
    for(let i=0;i<len&&i+start<N;i++){
      const t=i/len,s=white();
      u+=.48*(s-u);a+=.194*(u-a);f+=.071*(a-f);
      let x;
      if(low){
        y+=tone*(1+.86*(1-t)**25);
        x=(wave(y)+.335*wave(1.593*y)*(1-t)**4+.47*(a-f)*(1-t)**17)*(1-t)**6;
      }else if(clap){
        y+=tone*(1+.11*(1-t)**6);
        x=(.39*wave(y)*(1-t)**6+1.526*(u-f)+.296*(s-a))*(1-t)**5;
      }else if(swish){
        x=((u-f)*1.26+.348*(s-a))*sin(PI*t)**4;
      }else x=(s-u+.629*(u-a))*(1-t)**6;
      x*=g*ease(i/(low?164:clap?102:308));
      left[start+i]+=l*x;right[start+i]+=r*x;
      throwsL[start+i]+=l*x*.224;throwsR[start+i]+=r*x*.224;
    }
  }
  for(let b=4;b<104;b+=4){
    const k=Math.floor(b/12),modern=k>=7;
    if(k===4)continue;
    const g=[.28,.317,.626,.257,0,.241,.475,.864,1][k];
    percussion(b,modern?'kick':'frame',g*.178,-.038);
    if(k===2||k>=6)percussion(b+2.534,modern?'kick':'frame',g*.117,.067);
    if(k>=5){
      percussion(b+1.028,'brush',g*.086,.188);
      percussion(b+3.039,'brush',g*.098,.147);
    }
    if(k!==0)for(let j=0;j<8;j++){
      if(!modern&&!(j%2))continue;
      const pp=b+j*.5+(j%2?.031:0);
      percussion(pp,'pod',g*(j%2?.04:.023)*(1+.2*white()),-.431);
    }
  }
  for(const b of [23.94,47.816,59.86,83.952,95.923,103.977])percussion(b-1.203,'lift',b>82?.037:.019,.294);

  // Early cross-reflections and a continuously running eight-line diffuse hall.
  // Orthogonal Householder feedback preserves energy before each line's
  // low-pass / air absorption. No resets at picture boundaries.
  const delays=[1553,1847,2081,2237,2521,2687,2851,3187];
  const buffers=delays.map(buf),index=new Int32Array(8),memory=buf(8);
  const losses=delays.map(n=>.001**(n/(sr*1.91)));
  const injection=[1,1,-1,-1,-1,1,1,-1];
  let highL=0,highR=0,lowL=0,lowR=0,E=0;
  for(let i=0;i<N;i++){
    const s=throwsL[i],r=throwsR[i];
    let total=0;
    for(let j=0;j<8;j++){
      const y=buffers[j][index[j]];
      memory[j]+=.46*(y-memory[j]);total+=memory[j];
    }
    const X=.25*total;
    for(let j=0;j<8;j++){
      buffers[j][index[j]]=losses[j]*(memory[j]-X)+injection[j]*((j&1)?r:s);
      if(++index[j]===delays[j])index[j]=0;
    }
    const a=memory[0],b=memory[1],c=memory[2],d=memory[3],
          e=memory[4],f=memory[5],h=memory[6],k=memory[7];
    let x=left[i] +.193*(a+b-c+d-e+f+h+k);
    let y=right[i]+.193*(a-b+c+d+e+f+h-k);
    if(i>=961)x+=.358*throwsR[i-961];
    if(i>=1049)y+=.343*throwsL[i-1049];
    if(i>=2189)x+=.199*throwsL[i-2189];
    if(i>=2361)y-=.218*throwsR[i-2361];
    if(i>=3247)y+=.136*throwsL[i-3247];
    if(i>=3474)x-=.151*throwsR[i-3474];
    highL+=.00339*(x-highL);highR+=.00339*(y-highR);
    lowL+=.663*(x-highL-lowL);lowR+=.663*(y-highR-lowR);
    const fade=ease(i/960)*ease((N-1-i)/55140);
    left[i]=lowL*fade;right[i]=lowR*fade;
    E+=left[i]*left[i]+right[i]*right[i];
  }
  const gain=.122/sqrt(E/(N*2));
  for(const channel of [left,right])for(let i=0;i<N;i++){
    const x=gain*channel[i],a=abs(x);
    channel[i]=a<.49?x:Math.sign(x)*(.49+.365*Math.tanh((a-.49)/.365));
  }
  return [left,right];
}
