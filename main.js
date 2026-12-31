// The camera trip: scroll position -> which scene, where the camera stands. One WebGL2 canvas, picture size follows the speed of the device.
(function(){
const cv=document.getElementById('gl'),root=document.documentElement;if(!cv)return;
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const nav=navigator,phone=Math.min(screen.width,screen.height)<600,low=(nav.deviceMemory&&nav.deviceMemory<=3)||(nav.hardwareConcurrency||8)<=4&&phone;
const IDS=['top','frame','floors','ground','rock','mantle','core','earth','galaxy','dive','home'];
// no WebGL2: the same places as still pictures
const no=()=>{if(root.classList.contains('nogl'))return;root.classList.add('nogl');cv.style.display='none';const im=new Image();im.id='still';im.alt='';im.setAttribute('aria-hidden','true');im.style.cssText='position:fixed;inset:0;width:100%;height:100lvh;object-fit:cover;object-position:'+(innerWidth<900?'70%':'50%')+' 50%;z-index:0;pointer-events:none';cv.after(im);const up=()=>{let n='top';for(const id of IDS){const e=document.getElementById(id);if(e&&e.getBoundingClientRect().top<innerHeight*.5)n=id}n='still/'+n+'.jpg';if(im.getAttribute('src')!==n)im.src=n};addEventListener('scroll',up,{passive:true});up()};
let gl;try{gl=cv.getContext('webgl2',{antialias:false,alpha:false,depth:false,stencil:false,powerPreference:'high-performance',preserveDrawingBuffer:/[?&]shot/.test(location.search)})}catch(e){}
if(!gl)return no();
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mx=(a,b,t)=>a+(b-a)*t,m3=(a,b,t)=>a.map((v,i)=>mx(v,b[i],t));
let house,deep,space;const warm=f=>{gl.bindFramebuffer(gl.FRAMEBUFFER,ms);gl.viewport(0,0,16,16);f();gl.bindFramebuffer(gl.FRAMEBUFFER,null)};
// each scene is built and drawn once in advance, so that the trip does not stop at a border
const need=(k,w)=>{try{if(k===1){if(!deep&&window.NLDeep)deep=NLDeep(gl,{low});if(w&&deep)warm(()=>deep.draw(.1,0,16,16,0))}else{if(!space&&window.NLSpace)space=NLSpace(gl,{base:'',low});if(w&&space)warm(()=>{for(const p of[.02,.3,.7,.95])space.draw(p,0,16,16,0);space.dive(.8,0,16,16,0)})}}catch(e){console.error(e)}};try{house=NLHouse(gl,{low})}catch(e){console.error(e);return no()}
setTimeout(()=>need(1),300);setTimeout(()=>need(2),500);setTimeout(()=>need(1,1),2600);setTimeout(()=>need(2,1),3300);
// ---------------------------------------------------------------- film: soft light around lamps, zoom blur, grain, darker corners
const VS=`#version 300 es
const vec2 P[3]=vec2[3](vec2(-1,-1),vec2(3,-1),vec2(-1,3));out vec2 u;void main(){u=P[gl_VertexID]*.5+.5;gl_Position=vec4(P[gl_VertexID],0.,1.);}`;
const BF=`#version 300 es
precision mediump float;in vec2 u;out vec4 o;uniform sampler2D uT;uniform vec2 uR;void main(){vec3 c=(texture(uT,u+vec2(-.7,-.7)*uR).rgb+texture(uT,u+vec2(.7,-.7)*uR).rgb+texture(uT,u+vec2(-.7,.7)*uR).rgb+texture(uT,u+vec2(.7,.7)*uR).rgb)*.25;float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(.58,1.,l),1.);}`;
const PF=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D uT,uB;uniform vec2 uC,uA;uniform float uZ,uTime,uBloom,uG,uHot;uniform vec4 uFade;
float h(vec2 p){p=fract(p*vec2(443.897,441.423));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x);}
vec3 g(float l,float r){return textureLod(uB,u+vec2(r,r*.4)*uA,l).rgb+textureLod(uB,u+vec2(-r*.4,r)*uA,l).rgb+textureLod(uB,u+vec2(-r,-r*.4)*uA,l).rgb+textureLod(uB,u+vec2(r*.4,-r)*uA,l).rgb;}
void main(){vec2 d=u-uC;vec3 c;
if(abs(uZ)>.003){c=vec3(0);float j=h(gl_FragCoord.xy+fract(uTime)*61.)*.16;for(int i=0;i<7;i++){float t=(float(i)/6.+j)*uZ;c+=texture(uT,u-d*t).rgb;}c/=7.;}
else{vec2 a=d*dot(d,d)*.0045;c=vec3(texture(uT,u+a).r,texture(uT,u).g,texture(uT,u-a).b);}
vec3 b=g(1.,.004)*.075+g(2.6,.014)*.07+g(4.2,.045)*.085;c+=b*vec3(1.12,.86,.72)*uBloom;c*=uG;c=mix(c,min(c,vec3(1.))*vec3(1.,.85,.62),uHot);
vec2 v=(u-.5)*vec2(1.,.92);c*=1.-.62*smoothstep(.12,.62,dot(v,v)*1.5);
c=mix(c,uFade.rgb,uFade.a);float n=h(floor(gl_FragCoord.xy/1.4)+fract(uTime*7.3)*97.)-.5;c+=n*(.030-.014*dot(c,vec3(.333)));o=vec4(c,1.);}`;
const sh=(t,s)=>{const q=gl.createShader(t);gl.shaderSource(q,s);gl.compileShader(q);if(!gl.getShaderParameter(q,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(q));return q};
const prog=f=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const k=gl.getActiveUniform(p,i).name;u[k]=gl.getUniformLocation(p,k)}return{p,u}};
const Bp=prog(BF),Pp=prog(PF),ev=gl.createVertexArray();
let W=0,HH=0,ms,msc,msd,rt,rf,bt,bf,bw,bh,q=1;
const tex=(w,h,mip)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);const L=mip?Math.min(6,Math.floor(Math.log2(Math.max(w,h)))+1):1;gl.texStorage2D(gl.TEXTURE_2D,L,gl.RGBA8,w,h);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t};
const fbo=t=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return f};
function size(){const cw=cv.clientWidth||innerWidth,ch=cv.clientHeight||innerHeight,cap=phone?1.6:1.75;let k=Math.min(devicePixelRatio||1,cap)*q;const mp=cw*ch*k*k,lim=(phone?1.5e6:low?1.6e6:4.2e6);if(mp>lim)k*=Math.sqrt(lim/mp);const w=Math.max(2,Math.round(cw*k)),h=Math.max(2,Math.round(ch*k));if(w===W&&h===HH)return;W=w;HH=h;cv.width=w;cv.height=h;
 for(const t of[rt,bt])t&&gl.deleteTexture(t);for(const f of[ms,rf,bf])f&&gl.deleteFramebuffer(f);for(const r of[msc,msd])r&&gl.deleteRenderbuffer(r);
 rt=tex(w,h);rf=fbo(rt);bw=Math.max(2,w>>2);bh=Math.max(2,h>>2);bt=tex(bw,bh,1);bf=fbo(bt);
 const n=Math.min(low?2:4,gl.getParameter(gl.MAX_SAMPLES));ms=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,ms);msc=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,msc);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.RGBA8,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,msc);msd=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,msd);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,msd);cnt=0}
// ---------------------------------------------------------------- where we are
let S=[],FL=[];
function measure(){const y0=scrollY,vh=innerHeight;S=IDS.map(id=>{const e=document.getElementById(id);if(!e)return null;const r=e.getBoundingClientRect();return{id,a:r.top+y0,h:r.height}}).filter(Boolean);FL=[...document.querySelectorAll('#floors article')].map(e=>{const r=e.getBoundingClientRect();return r.top+y0+r.height/2})}
function where(y){const vh=innerHeight,f=y+vh*.5;let s=S[0];for(const x of S)if(f>=x.a)s=x;let p=(f-s.a)/s.h;if(s.id==='top')p=cl((f-s.a-vh*.5)/(s.h-vh*.5));const end=document.documentElement.scrollHeight-vh;if(s.id==='home')p=cl((f-s.a)/Math.max(1,end+vh*.5-s.a));return[s.id,cl(p),f]}
const LINES=['end','perm','rest','crit','self','like','dont','ask','look'];
const Lit=new Float32Array(10);let wide=true,asp=1.6;
const NLs=()=>window.NL&&window.NL.on;
function lights(dt,focus,all){const on=NLs();for(let f=1;f<=9;f++){const k=(window.GUIDE&&GUIDE.LINES&&GUIDE.LINES.find(x=>x.n===f)||{}).k||LINES[9-f];const me=focus&&Math.abs(focus-f)<.6;let v=all||!on||!on.has||on.has(k)?1:me?.40:.05;if(focus&&!me)v*=.5;Lit[f]+=(v-Lit[f])*(calm?1:1-Math.exp(-dt*4))}}
// camera for the house. asp = width/height; subject stands right on wide screens and in the upper half on phones
const V0=()=>{const d=wide?Math.max(60,49/asp*1.02):Math.max(64,36/asp);return{eye:[-d*.30,9,d*.95],at:[0,18.6,0],fov:.70,cx:wide?.36:0,cy:wide?0:.27}};
const V1=()=>{const d=wide?62:Math.max(74,35/asp);return{eye:[-d*.62,30,d*.80],at:[0,20,0],fov:.70,cx:wide?.36:0,cy:wide?0:.26}};
const VF=f=>{const y=1+(f-1)*3+(f-1)*GAP+1.3,d=Math.max(wide?10.4:9,(wide?13.4:6.5)/(.728*asp));return{eye:[wide?4.1:5.0,y+.85,2.6+d],at:[wide?5.2:5.4,y-.02,1.2],fov:.70,cx:wide?.40:0,cy:wide?0:.40}};
const GAP=.5,mixV=(a,b,t)=>({eye:m3(a.eye,b.eye,t),at:m3(a.at,b.at,t),fov:mx(a.fov,b.fov,t),cx:mx(a.cx,b.cx,t),cy:mx(a.cy,b.cy,t)});
function shot(id,p,f,time,dt){let v,open=[0,0,0,0],fade=[0,0,0,0],sign=1,fogk=1;const cx=wide?.36:0;
 if(id==='top'){v=mixV(V0(),V1(),sm(.35,1,p)*.55);v.eye[0]+=calm?0:Math.sin(time*.11)*.8;lights(dt);return{m:0,v,open,fade,sign:cl(time*1.2-.6),fogk}}
 if(id==='frame'){const o=sm(.05,.62,p);open=[o,o*GAP,o,sm(.66,.97,p)];v=mixV(mixV(V0(),V1(),.55),V1(),sm(0,.4,p));v=mixV(v,VF(9),sm(.52,1,p));lights(dt);return{m:0,v,open,fade,sign,fogk}}
 const vh=innerHeight,fs=S.find(x=>x.id==='floors'),E1=fs&&FL.length?fs.a+fs.h+vh*.34:0,E0=FL.length?FL[FL.length-1]+vh*(wide?.34:.42):0;
 if(id==='floors'||id==='ground'&&f<E1){let i=0;while(i<FL.length-1&&f>FL[i+1])i++;const a=FL[i],b=FL[i+1]||a+1,t=i>=FL.length-1?0:cl((f-a)/(b-a));let fl=9-i-sm(.32,.68,t);if(f<FL[0])fl=9;open=[1,GAP,1,1];v=VF(fl);lights(dt,Math.round(fl));
  if(E1>0){const e=cl((f-E0)/(E1-E0)),h={eye:[4.6,7.5,20.500],at:[2.6,.2,12.6],fov:.70,cx:v.cx,cy:v.cy*.5},w={eye:[2.6,.75,13.25],at:[2.6,-6,12.95],fov:.70,cx:0,cy:0};if(e>0){v=mixV(v,h,sm(0,.55,e));v=mixV(v,w,sm(.5,1,e));fade=[.012,.011,.012,sm(.82,1,e)]}}
  return{m:0,v,open,fade,sign,fogk}}
 if(id==='ground'){const g=S.find(x=>x.id==='ground'),k=cl((f-E1)/(g.a+g.h-E1));return{m:1,p:mx(0,.27,k),cx,fade:[.012,.011,.012,1-sm(0,.05,k)]}}
 if(id==='rock')return{m:1,p:mx(.27,.62,p),cx,fade};
 if(id==='mantle')return{m:1,p:mx(.62,.89,p),cx,fade};
 if(id==='core')return p<.55?{m:1,p:mx(.89,1,p/.55),cx,fade}:{m:2,p:mx(0,.05,(p-.55)/.45),cx,fade};
 if(id==='earth'){const k=p<.24?mx(.05,.40,sm(0,1,p/.24)):p<.86?mx(.40,.50,(p-.24)/.62):mx(.50,.60,(p-.86)/.14);return{m:2,p:k,cx:wide?mx(.36,.52,sm(.02,.26,p)):0,fade}}
 if(id==='galaxy')return{m:2,p:p<.2?mx(.60,.90,sm(0,1,p/.2)):mx(.90,1,(p-.2)/.8),cx:wide?mx(.52,.44,sm(0,.3,p)):0,fade};
 if(id==='dive')return{m:3,p:sm(-.02,.99,p),cx:wide?mx(.44,0,sm(0,.5,p)):0,fade};
 // home: out of the cloud, down to the house, all windows on
 const k=sm(0,.30,p),a={eye:[-6,120,34],at:[0,14,0],fov:.80,cx:0,cy:0},b=V0();b.eye[0]=-b.eye[0]*.55;b.eye[1]=8;v=mixV(a,b,k);if(p>.3)v=mixV(v,V0(),sm(.3,1,p)*.6);lights(dt,0,0);return{m:0,v,open,fade:[.718,.651,.639,1-sm(0,.045,p)],sign,fogk:1+1.5*(1-sm(0,.12,p))}}
// ---------------------------------------------------------------- frame
let cur=scrollY,last=0,t0=0,cnt=0,acc=0,vel=0,run=true,vis=true,lastDraw=0,dirty=true;
function frame(now){if(!run)return;requestAnimationFrame(frame);if(!vis||!S.length)return;now/=1000;if(!t0){t0=now;last=now}const dt=Math.min(.1,now-last);last=now;const time=calm?8:now-t0;
 const goal=scrollY,prev=cur;cur+=(goal-cur)*(calm?1:1-Math.exp(-dt*7));if(Math.abs(goal-cur)<.4)cur=goal;const sp=(cur-prev)/Math.max(dt,.004)/innerHeight;vel+=(sp-vel)*(1-Math.exp(-dt*9));
 if(calm&&!dirty&&cur===prev)return;const moving=Math.abs(cur-prev)>.3;if(!moving&&now-lastDraw<1/34)return;// calm water: 30 pictures a second are enough for snow
 const gap=now-lastDraw;lastDraw=now;dirty=false;draw(time,dt);
 if(moving&&gap<1.5){acc+=gap;if(++cnt>=24||acc>1){const a=acc/cnt;cnt=0;acc=0;if(a>.0235&&q>.5){q=Math.max(.5,q*.84);size()}else if(a<.0125&&q<1){q=Math.min(1,q*1.1);size()}}}}
const T1=document.querySelector('#top .tx');
function draw(time,dt){const[id,p,f]=where(cur),s=shot(id,p,f,time,dt);if(T1)T1.style.opacity=id==='top'?(1-sm(wide?.45:.22,wide?.8:.5,p)).toFixed(3):'0';window.NLwhere={id,p};
 gl.bindFramebuffer(gl.FRAMEBUFFER,ms);gl.viewport(0,0,W,HH);gl.disable(gl.SCISSOR_TEST);
 let c=[.5,.5],bloom=1,z=0,gain=1,hot=0;if(s.m===1){gain=mx(wide?1.35:1.75,1,sm(.45,.72,s.p));hot=sm(.80,.95,s.p)}if(s.m===2)hot=1-sm(.10,.24,s.p);if(root.dataset.scene!==id)root.dataset.scene=id;root.classList.toggle('hot',hot>.35);
 if(s.m===0){house.draw({...s.v,open:s.open,sign:s.sign,lit:Lit,fogk:s.fogk},time,W,HH);c=[.5+s.v.cx*.5,.5+s.v.cy*.5];z=id==='frame'||id==='home'?cl(vel*.03,-.06,.06):id==='floors'?0:cl(vel*.02,-.05,.05)}
 else{gl.disable(gl.CULL_FACE);need(s.m===1?1:2);gl.bindFramebuffer(gl.FRAMEBUFFER,ms);gl.viewport(0,0,W,HH);if(s.m===1&&deep)deep.draw(s.p,time,W,HH,s.cx);else if(s.m===2&&space)space.draw(s.p,time,W,HH,s.cx);else if(s.m===3&&space)space.dive(s.p,time,W,HH,s.cx);else{gl.clearColor(.05,.05,.06,1);gl.clear(gl.COLOR_BUFFER_BIT)}c=[.5+s.cx*.5,.5];bloom=s.m===1?.7:.55;z=cl(vel*(s.m===3?.09:.045),-.12,.12)}
 if(calm)z=0;
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,rf);gl.blitFramebuffer(0,0,W,HH,0,0,W,HH,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,ms);gl.invalidateFramebuffer&&gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT]);
 gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.bindVertexArray(ev);gl.activeTexture(gl.TEXTURE0);
 gl.bindFramebuffer(gl.FRAMEBUFFER,bf);gl.viewport(0,0,bw,bh);gl.useProgram(Bp.p);gl.bindTexture(gl.TEXTURE_2D,rt);gl.uniform1i(Bp.u.uT,0);gl.uniform2f(Bp.u.uR,2/W,2/HH);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindTexture(gl.TEXTURE_2D,bt);gl.generateMipmap(gl.TEXTURE_2D);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,HH);gl.useProgram(Pp.p);gl.uniform1i(Pp.u.uT,0);gl.uniform1i(Pp.u.uB,1);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,bt);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,rt);gl.uniform2f(Pp.u.uC,c[0],c[1]);gl.uniform2f(Pp.u.uA,HH/W,1);gl.uniform1f(Pp.u.uZ,z);gl.uniform1f(Pp.u.uTime,calm?0:time%50);gl.uniform1f(Pp.u.uBloom,bloom);gl.uniform1f(Pp.u.uG,gain);gl.uniform1f(Pp.u.uHot,hot);gl.uniform4fv(Pp.u.uFade,s.fade);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindVertexArray(null)}
function fit(){wide=innerWidth>=900;size();asp=W/HH;measure();dirty=true}
addEventListener('resize',fit);document.addEventListener('visibilitychange',()=>{vis=!document.hidden;last=performance.now()/1000;cnt=0;acc=0});document.addEventListener('nl',()=>{dirty=true});addEventListener('scroll',()=>{dirty=true},{passive:true});
if(window.ResizeObserver)new ResizeObserver(()=>{measure();dirty=true}).observe(document.body);addEventListener('load',fit);document.fonts&&document.fonts.ready.then(fit);
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();run=false;no()});cv.addEventListener('webglcontextrestored',()=>location.reload());
Lit.fill(.9);fit();window.NLcam={at:(y,t=8)=>{cur=y;vel=0;measure();for(let i=0;i<40;i++)lights(.1);draw(t,.1);draw(t,.1)},info:()=>({W,H:HH,q,boxes:house.count,low})};requestAnimationFrame(frame);
})();
