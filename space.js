/* Space part of the trip: core of the Earth -> Earth -> Moon, Sun -> stars -> Milky Way, and the fall back home. Plain WebGL2. */
window.NLSpace = function (gl, opts) {
  'use strict';
  opts = opts || {};
  var low = !!opts.low, base = opts.base || '', F = 2.2;

  /* ---------- shaders ---------- */
  var HEAD = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler3D;\n#define OCT ' + (low ? 3 : 4) + '\n#define F 2.2\n';
  var FSV = '#version 300 es\nprecision highp float;const vec2 P[3]=vec2[3](vec2(-1.,-1.),vec2(3.,-1.),vec2(-1.,3.));void main(){gl_Position=vec4(P[gl_VertexID],0.,1.);}';
  var LIB = [
    'uniform vec2 uRes;uniform float uCx,uT;uniform sampler3D uN;out vec4 o;',
    'float n3(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return textureLod(uN,(i+f+.5)/32.,0.).r;}',
    'float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<OCT;i++){s+=a*n3(p);p=p.yzx*2.03+vec3(7.3,3.1,5.7);a*=.5;}return s/(1.-pow(.5,float(OCT)));}',
    'float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}',
    'vec3 dith(){float a=hash(gl_FragCoord.xy+fract(uT)*61.),b=hash(gl_FragCoord.yx+17.+fract(uT)*37.);return vec3((a+b-1.)/255.*1.4);}',
    'vec2 scr(){vec2 n=gl_FragCoord.xy/uRes*2.-1.;n.x-=uCx;return n*uRes/min(uRes.x,uRes.y);}',
    'vec3 tone(vec3 c){c=max(c,0.);return pow(1.-exp(-c*1.25),vec3(.4545*1.12));}'
  ].join('\n');

  var PLANET = HEAD + LIB + [
    'uniform float uD,uW,uHeat,uHas,uFade,uAlt,uCloud,uFlat,uSunI,uGlow;uniform sampler2D uTex;uniform mat3 uGeo,uWed;uniform vec3 uL,uSun,uMoon;',
    'vec3 hot(float t){t=clamp(t,0.,1.15);return vec3(pow(smoothstep(-.02,.72,t),1.7)*1.25,pow(smoothstep(.16,1.06,t),1.9)*1.15,pow(smoothstep(.5,1.2,t),2.2)*1.0)*(.35+1.9*t*t);}',
    // cut face of the planet, wedge space
    'vec3 rock(vec3 p){float r=length(p);vec3 d=p/max(r,1e-4);',
    ' float wob=(n3(d*7.+3.)-.5)*.022+(n3(d*19.+1.)-.5)*.010;float rr=r+wob;',
    ' float eps=.006+.010*r;vec3 q=p-d*eps;',
    ' vec3 res;',
    ' if(rr<.546){',
    '  vec3 w=vec3(fbm(p*6.+vec3(0.,uT*.05,0.)),fbm(p*6.+vec3(4.7,1.,uT*.04)),fbm(p*6.+9.1));',
    '  float f=fbm(p*9.+(w-.5)*5.5-d*uT*.05);float fil=1.-abs(2.*fbm(p*16.+(w-.5)*7.+3.)-1.);',
    '  float k=(rr-.19)/.356;float t=mix(.90,.62,smoothstep(0.,1.,k))+(f-.5)*.50+(fil-.75)*.24;',
    '  res=hot(t)*vec3(1.12,.74,.36);res*=1.-.50*smoothstep(.62,.36,f);',
    ' }else if(rr<.985){',
    '  float k=(rr-.546)/.44;',
    '  vec3 s=d*7.+vec3(0.,0.,r*2.);vec3 w=vec3(n3(s+uT*.012),n3(s+5.2),n3(s+9.7-uT*.01))-.5;',
    '  float pl=fbm(d*8.+w*2.6+vec3(r*2.2-uT*.02));',
    '  float g=fbm(p*34.+w*3.),g2=fbm(q*34.+w*3.);float big=fbm(p*13.+w*2.),big2=fbm(q*13.+w*2.);',
    '  float t=mix(.60,.27,pow(k,.75));t-=.10*smoothstep(.76,.82,rr);',
    '  t+=(pl-.5)*.42*(1.-.55*k)+(g-.5)*.12;',
    '  float cr=1.-abs(2.*n3(p*24.+w*4.)-1.);t+=.10*pow(cr,9.)*(1.-k*.5);',
    '  float rel=clamp(1.+(g2-g)*3.6+(big2-big)*4.2,.18,2.1);',
    '  res=hot(t)*rel;',
    '  res+=vec3(.055,.022,.012)*rel*(.5+g);',
    '  res*=1.+1.4*exp(-(rr-.546)*22.);',
    ' }else{float g=fbm(p*60.);res=vec3(.13,.10,.085)*(.5+g)*(.6+.6*smoothstep(.985,1.,r));}',
    ' float e=abs(rr-.546);res+=vec3(1.,.42,.10)*.55*exp(-e*70.);',
    ' res*=1.-.55*exp(-abs(rr-.985)*260.);',
    ' res+=vec3(1.,.60,.22)*.022/(r*r+.014);res*=mix(.62,1.,smoothstep(.3,1.3,uD));',
    ' return res;}',
    'float ln(float x,float w,float s){float a=abs(fract(x)-.5);return smoothstep(w+s,w,a)*min(1.,w*3./(s+w));}',
    // Kyiv at close range, k in km, px = km per pixel
    'float kyiv(vec2 k,float px){float n=n3(vec3(k*.16,3.)),n2=n3(vec3(k*.5,8.));',
    ' float d=length(k*vec2(1.,.82)+(n-.5)*7.);float den=exp(-d*d/170.)*(.35+.9*smoothstep(.25,.7,n))+.10*exp(-d/22.)*smoothstep(.55,.8,n2);',
    ' float riv=abs(k.x-2.6-1.7*sin(k.y*.17+.6)-.9*sin(k.y*.41))-(.42+.35*n);float wet=smoothstep(-.12,.12,riv);',
    ' vec2 a=mat2(.89,.46,-.46,.89)*k+(n2-.5)*.5,b=mat2(.72,-.69,.69,.72)*k+(n-.5)*1.2;vec2 c=mix(a,b,step(0.,k.x-2.6));',
    ' float st=max(ln(c.x*1.5,.035,px*1.5),ln(c.y*1.15,.035,px*1.15));float av=max(ln(c.x*.31,.018,px*.31),ln(c.y*.27,.018,px*.27));',
    ' float an=atan(k.y,k.x);float rad=ln(an*1.75+.3*n,.02,px/max(d,.7)*1.75)*(smoothstep(26.,3.,d)+.16*smoothstep(120.,20.,d));',
    ' float lamp=.45+.9*pow(n3(vec3(k*7.,1.)),2.);float win=pow(n3(vec3(k*13.,5.)),4.)*1.6;',
    ' float v=den*(.10+st*.75*lamp+win)+(av*.95+rad*.8)*(den*.9+.05*smoothstep(40.,8.,d))*lamp;v*=wet;',
    ' float br=ln(k.y*.21+.1,.012,px*.21)*(1.-wet)*.55*smoothstep(14.,5.,abs(k.y));return v+br;}',
    'float towns(vec2 k){float s=0.;for(int j=0;j<2;j++){float c=j==0?19.:7.5;vec2 q=k/c+float(j)*3.7;vec2 i=floor(q);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=i+vec2(x,y);vec3 h=vec3(hash(g+.7),hash(g+9.3),hash(g+23.1));vec2 d=(q-g-.15-.7*h.xy)*c;float r=(j==0?1.7:.42)*(.2+1.5*pow(h.z,5.));float e=dot(d,d)/(r*r);if(h.z>(j==0?.5:.3)&&e<9.)s+=exp(-e*(.7+1.6*n3(vec3(k*1.9,4.))))*(.35+.65*h.z);}}vec2 w=vec2(n3(vec3(k*.035,1.)),n3(vec3(k*.035,7.)))-.5;vec2 a=mat2(.83,.56,-.56,.83)*k+w*30.;float px=uAlt*6371.*2./(F*min(uRes.x,uRes.y));float rd=max(ln(a.x*.021+.2,.0035,px*.021),ln(a.y*.026+.4,.0035,px*.026));return s*(.55+.9*n3(vec3(k*5.,6.)))*(.35+1.1*smoothstep(.3,.7,n3(vec3(k*.045,3.))))+rd*.30*pow(n3(vec3(k*1.3,2.)),1.5);}',
    'vec3 surf(vec3 n,vec3 rd,vec3 L){vec3 g=uGeo*n;float la=asin(clamp(g.y,-1.,1.)),lo=atan(g.x,g.z);vec2 tu=vec2(lo/6.2831853+.5,.5-la/3.14159265);',
    ' vec3 m=uHas>.5?texture(uTex,tu).rgb:vec3(.2,0.,.2);float fine=fbm(g*90.);m.b*=smoothstep(1.47,1.24,la);',
    ' float land=smoothstep(.40,.60,m.r+(fine-.5)*.35);',
    ' float cl=smoothstep(.22,.95,m.b+(fbm(g*14.+vec3(uT*.003,0.,0.))-.5)*.9+(fine-.5)*.35);cl*=smoothstep(.10,.5,uAlt)*.9+.1;',
    ' float nl=dot(n,L),nv=max(dot(n,-rd),0.);',
    ' float rel=n3(g*46.)-.5;vec3 night=mix(vec3(.0022,.0046,.0098),vec3(.0072,.0088,.0118)*(1.+rel*.9),land);',
    ' night+=cl*vec3(.017,.021,.029)*(.6+fine*.8);',
    ' float li=m.g;float sp=.55+.9*n3(g*420.);vec3 lit=(vec3(1.,.56,.21)*pow(li,1.45)*1.5*sp+vec3(1.,.80,.52)*pow(li,4.)*2.6);',
    ' if(uAlt<1.4){float z2=smoothstep(1.4,.35,uAlt);float gr=5.2*pow(n3(g*560.),3.6)+3.4*pow(n3(g*1300.+7.),4.);lit*=mix(1.,gr*.85,z2);}lit*=1.-.72*cl;lit*=.25+.75*smoothstep(.02,.35,nv);',
    ' if(uAlt<.60){float z=smoothstep(.60,.13,uAlt);vec2 k=n.xy*6371.;float px=uAlt*6371.*2./(F*min(uRes.x,uRes.y));float far=smoothstep(95.,30.,length(k));',
    '  float c=kyiv(k,px);float tw=towns(k)*land*(.45+1.3*min(li,1.));vec3 cc=vec3(1.,.60,.26)*(c*1.7+tw*.5)+vec3(1.,.86,.64)*c*c*1.3;lit=mix(lit,cc+lit*mix(.55,.05,smoothstep(.25,.05,uAlt))*(1.-far)+vec3(1.,.55,.22)*.035*exp(-dot(k,k)/700.),z);}',
    ' vec3 day=mix(vec3(.012,.045,.12),mix(vec3(.055,.075,.030),vec3(.21,.16,.09),smoothstep(.35,.65,fine+(.5-abs(la))*.35)),land);',
    ' day+=pow(max(dot(reflect(rd,n),L),0.),40.)*vec3(.9,.75,.55)*(1.-land)*.7;day=mix(day,vec3(.80,.82,.86),cl*.9);',
    ' float dl=max(nl,0.);vec3 sunc=mix(vec3(1.,.42,.16),vec3(1.,.96,.90),smoothstep(0.,.32,nl));',
    ' vec3 c=night+lit*smoothstep(.10,-.12,nl)+day*sunc*dl*2.3;',
    ' c+=vec3(.55,.20,.08)*.05*exp(-pow((nl+.02)/.07,2.));',
    ' float fr=pow(1.-nv,3.2);c+=vec3(.10,.26,.72)*fr*(.016+1.5*smoothstep(-.18,.45,nl));return c;}',
    'float crat(vec3 p,float s){p*=s;vec3 i=floor(p);float h=0.;for(int x=0;x<=1;x++)for(int y=0;y<=1;y++)for(int z=0;z<=1;z++){vec3 c=i+vec3(x,y,z);vec3 j=vec3(n3(c*3.7+1.3),n3(c*5.1+7.7),n3(c*4.3+3.9));float d=length(p-c-(j-.5)*.8)/(.22+.36*j.x);h+=d<1.35?(smoothstep(1.,.25,d)*-1.+.55*exp(-pow((d-1.)/.13,2.)))*(.3+.7*j.y):0.;}return h;}',
    'float mh(vec3 n){return crat(n,3.1)*.050+crat(n+3.,7.3)*.026+crat(n+7.,17.)*.012+fbm(n*24.)*.016;}',
    'void main(){vec2 uv=scr();vec3 rd=normalize(vec3(uv,-F)),ro=vec3(0.,0.,uD);float px=2./min(uRes.x,uRes.y);',
    ' vec3 col=vec3(0.);float al=0.;',
    ' float tm=-dot(ro,rd);vec3 q=ro+rd*tm;float b2=dot(q,q),b=sqrt(b2);float pw=px*uD/F;',
    ' if(uD<420.){',
    '  bool hit=false;',
    '  if(b<1.&&tm>-1.){float s=sqrt(1.-b2),t0=tm-s;bool ins=t0<0.;vec3 P=ro+rd*t0;vec3 W=uWed*P;',
    '   bool cut=uW>.0005&&(ins||abs(atan(W.x,W.z))<uW);',
    '   if(!cut){col=surf(normalize(P),rd,uL);hit=true;}',
    '   else{vec3 wo=uWed*ro,wd=uWed*rd;float best=1e9;int id=0;float sw=sin(uW),cw=cos(uW);',
    '    for(int i=0;i<2;i++){float sg=i==0?1.:-1.;vec3 nn=vec3(cw*sg,0.,-sw);float dn=dot(wd,nn);if(abs(dn)>1e-5){float t=-dot(wo,nn)/dn;vec3 h=wo+wd*t;if(t>0.&&t<best&&h.x*sw*sg+h.z*cw>0.&&dot(h,h)<1.){best=t;id=1+i;}}}',
    '    float c2=.191*.191-b2;if(c2>0.){float t=tm-sqrt(c2);if(t>0.&&t<best){best=t;id=3;}}',
    '    if(id==3){vec3 h=wo+wd*best;vec3 nn=normalize(h);float v=max(dot(nn,-wd),0.);float g=fbm(nn*9.+uT*.05),g2=fbm(nn*26.-uT*.06);',
    '      col=mix(vec3(2.3,.50,.06),vec3(3.0,1.80,.90),pow(v,.85))*(.40+.72*g+.50*g2);hit=true;}',
    '    else if(id>0){vec3 h=wo+wd*best;col=rock(h);float oc=smoothstep(0.,.10,length(h.xz)-0.);col*=.62+.38*oc;hit=true;}',
    '   }}',
    '  if(uW>.0005){float op=smoothstep(0.,.5,uW);float gl=exp(-max(b-.185,0.)*7.5);col+=vec3(1.,.60,.24)*gl*.34*op;col+=vec3(1.,.40,.12)*.05*op*exp(-b*2.2);}',
    '  if(hit)al=1.-uFade*0.;',
    '  float ed=smoothstep(1.+pw,1.-pw,b);if(hit&&uD>1.02){}',
    '  if(!hit&&b>=1.&&tm>0.){vec3 ln2=q/b;float s=dot(ln2,uL);float h=(b-1.);float sun=smoothstep(-.42,.55,s);float day=smoothstep(.02,.62,s);',
    '    float th=.0065+.0055*sun;float a=exp(-h/th),a2=exp(-h/(th*3.2));vec3 rim=mix(vec3(.07,.20,.62),vec3(.42,.66,1.),day)*(a*1.5+a2*.13)*(.035+1.9*sun*sun);',
    '    rim+=vec3(1.,.46,.16)*exp(-h/.006)*exp(-pow((s-.06)/.20,2.))*.55;rim+=vec3(.05,.11,.10)*exp(-pow((h-.012)/.005,2.))*.12;float ct=uW>.0005?1.-smoothstep(uW+.10,uW-.10,abs(atan((uWed*ln2).x,(uWed*ln2).z))):1.;col+=rim*ct;al=max(al,clamp(a*1.2,0.,1.)*ct);}',
    ' }',
    // tiny Earth
    ' if(uD>45.){float rr=max(F/uD,px*1.15);float d=length(uv)/rr;float k=smoothstep(45.,260.,uD);col=mix(col,vec3(0.),0.)+vec3(.62,.80,1.)*k*(exp(-d*d*.9)*1.1+.10*exp(-d*.55))*smoothstep(9000.,1500.,uD);}',
    // Moon
    ' vec3 mo=ro-uMoon;if(uD>uMoon.z&&uD<420.){float mt=-dot(mo,rd);vec3 mq=mo+rd*mt;float R=.27;float mb=length(mq);float mp=px*max(mt,.01)/F;if(mb<R+mp&&mt>0.){float s=sqrt(max(R*R-mb*mb,0.));vec3 n=normalize(mq-rd*s);vec3 L=normalize(vec3(.86,.30,.16));',
    '   vec3 t1=normalize(cross(n,vec3(.1,1.,.2))),t2=cross(n,t1);float e=.010;float h0=mh(n),h1=mh(normalize(n+t1*e)),h2=mh(normalize(n+t2*e));vec3 nb=normalize(n-(t1*(h1-h0)+t2*(h2-h0))/e*.55);',
    '   float mar=smoothstep(.44,.62,fbm(n*2.3+4.));float al0=mix(.30,.13,mar)*(.75+.5*fbm(n*11.))+.05*max(h0,0.)*8.;float nl=dot(nb,L);float li=max(nl,0.)*smoothstep(-.06,.12,dot(n,L));',
    '   vec3 mc=vec3(1.,.965,.91)*al0*li*2.5+vec3(.0005,.0007,.0011)*(.6+al0);float a=smoothstep(R+mp,R-mp,mb);col=mix(col,mc,a);al=mix(al,1.,a);}}',
    // Sun
    ' if(uSunI>.0005){vec3 sd=uSun-ro;vec2 sp=sd.xy/-sd.z*F;float d=length(uv-sp);float R=max(7.5*F/-sd.z,px*.9);',
    '   float disc=smoothstep(R*1.25,R*.75,d);float x=d/(R+.004);float gg=1./(1.+x*x*.55);',
    '   vec3 s=vec3(1.,.97,.90)*disc*6.+vec3(1.,.88,.70)*gg*1.5*exp(-d*1.6)+vec3(1.,.76,.50)*uGlow*(.0085/(d+.045)*exp(-d*2.6)+.045*exp(-d*7.));',
    '   float an=atan(uv.y-sp.y,uv.x-sp.x);float ray=.6+.4*n3(vec3(cos(an)*9.,sin(an)*9.,2.));s+=vec3(1.,.84,.62)*.030*uGlow*ray*exp(-d*6.)/(d*4.+.22);col+=s*uSunI*(1.-al*step(b,1.)*step(uD,420.));}',
    // falling into snow clouds
    ' if(uCloud>.001){float z=.35+uAlt*26.;vec2 c=uv*z;float a=fbm(vec3(c*1.6+3.,uT*.03)),f=fbm(vec3(c*3.7+a*2.,uT*.05+4.));float dn=a*.65+f*.35;float cov=smoothstep(1.02-uCloud*1.15,1.30-uCloud*1.0,dn+.12);',
    '   vec3 cc=mix(vec3(.17,.125,.115),vec3(.60,.47,.44),smoothstep(.25,.75,dn));col=mix(col,cc,cov);al=max(al,cov);}',
    ' col=tone(col);',
    ' if(uHeat>.0005){float r=length((gl_FragCoord.xy/uRes*2.-1.)*vec2(.86,.86));vec3 h=mix(vec3(1.,.945,.812),vec3(1.,.702,.278),smoothstep(.10,1.25,r));h*=1.+(fbm(vec3(uv*2.2,uT*.12))-.5)*.022;col=mix(col,h,uHeat);al=max(al,uHeat);}',
    ' if(uFlat>0.){col=mix(col,vec3(183.,166.,163.)/255.,uFlat);al=max(al,uFlat);}',
    ' col+=dith()*(1.-step(.999,uFlat));o=vec4(max(col,0.)*uFade,al*uFade);}'
  ].join('\n');

  /* diffuse light of the Milky Way */
  var GAL = HEAD + LIB + [
    'uniform mat3 uInv;uniform vec3 uCam;uniform float uA,uRot;',
    'const float PIT=4.05;',
    'void main(){vec2 uv=scr();vec3 rd=uInv*normalize(vec3(uv,-F));vec3 ro=uCam;vec3 col=vec3(0.);float tr=1.;',
    ' float t=-ro.z/rd.z;',
    // bulge: soft flattened ball, integrated along the ray
    ' vec3 sc=vec3(1.,1.,1.75);float cb=cos(-.45),sb=sin(-.45);mat3 br=mat3(cb,-sb,0.,sb,cb,0.,0.,0.,1.);vec3 bo=br*ro*sc,bd=br*rd*sc;bo.y*=2.5;bd.y*=2.5;float bl=length(bd);bd/=bl;vec3 bq=bo-bd*dot(bo,bd);float bb=dot(bq,bq);',
    ' float bul=exp(-bb/.0040)*1.0+exp(-bb/.034)*.46+exp(-sqrt(bb)/.085)*.55+.10*exp(-sqrt(bb)/.22);bul*=step(0.,-dot(bo,bd));',
    ' if(t>0.){vec3 P=ro+rd*t;vec2 x=P.xy;float r=length(x);if(r<1.9){float th=atan(x.y,x.x);',
    '  float lr=log(max(r,.02)/.23);vec3 w=vec3(fbm(vec3(x*5.,1.)),fbm(vec3(x*5.+4.,7.)),fbm(vec3(x*13.,3.)))-.5;',
    '  float ps=th-lr*PIT+w.x*.62+w.z*.42;',
    '  float a1=pow(.5+.5*cos(2.*ps),2.6),a2=pow(.5+.5*cos(2.*ps+3.14159),4.)*.62;float arm=a1+a2;',
    '  vec3 sq=vec3(cos(ps)*2.2,sin(ps)*2.2,lr*3.2);float cloudy=mix(fbm(vec3(x*15.+w.xy*1.2,9.)),fbm(sq*2.4+vec3(x*4.,0.)),.38);float fine=fbm(vec3(x*31.+w.xy*3.,5.));float grain=n3(vec3(x*150.,2.))*.6+n3(vec3(x*290.,6.))*.4;grain=mix(grain,n3(vec3(x*760.,4.))*.55+n3(vec3(x*1500.,8.))*.45,.5*smoothstep(1.2,.2,length(ro-P)));',
    '  float disk=exp(-r*2.75)*smoothstep(1.22,.55,r+w.x*.25);float inn=smoothstep(.13,.34,r);',
    '  float cl=pow(cloudy,1.6)*2.1*(.55+.9*fine);float li=disk*(.30+2.9*arm*inn*cl)*(.30+1.40*grain*grain*1.6);',
    '  float hii=pow(smoothstep(.60,.86,fine*.6+cloudy*.42),2.)*arm*disk*inn;',
    '  float d1=pow(.5+.5*cos(2.*(ps-.44)),7.)+.55*pow(.5+.5*cos(2.*(ps-.44)+3.14159),9.);float fil=1.-abs(2.*fbm(vec3(x*12.+w.yx*2.4,2.)+sq*.8)-1.);',
    '  float du=(d1*1.45*smoothstep(.42,.95,fil)+.34*smoothstep(.72,.98,fil))*smoothstep(1.05,.45,r)*smoothstep(.12,.30,r);',
    '  vec2 bx=(br*vec3(x,0.)).xy;float lane=exp(-pow((abs(bx.y)-.030-.02*w.x)/.014,2.))*smoothstep(.02,.09,abs(bx.x))*smoothstep(.31,.18,abs(bx.x))*step(0.,-bx.x*bx.y);du+=lane*.45;',
    '  vec3 old=vec3(1.,.80,.56),yng=vec3(.60,.745,1.);vec3 c=mix(old,yng,smoothstep(.15,.52,r)*(.42+.58*clamp(arm*1.2,0.,1.)));',
    '  float gz=smoothstep(.02,.20,abs(ro.z))*smoothstep(.0,.10,abs(rd.z));',
    '  vec3 ab=exp(-du*vec3(1.05,1.45,1.95)*1.25);col+=(c*li*1.55+vec3(.86,.90,1.)*hii*2.6)*ab*gz;',
    '  col+=vec3(1.,.75,.44)*bul*mix(vec3(1.),ab,.62);',
    ' }else col+=vec3(1.,.75,.44)*bul;}else col+=vec3(1.,.75,.44)*bul;',
    ' col=tone(col*uA*.92);o=vec4(max(col+dith(),0.),0.);}'
  ].join('\n');

  /* stars near the Sun: points and short streaks */
  var STV = '#version 300 es\nprecision highp float;layout(location=0)in vec4 a;layout(location=1)in vec4 b;uniform vec2 uRes;uniform float uCx,uZ,uS,uA,uPx,uMode;out vec4 c;' +
    'void main(){const float L=12.;float d=mod(uZ-a.z,L);float z=d+b.w*uS;float m=min(uRes.x,uRes.y);vec2 s=2.2*a.xy/max(z,.02)*m/uRes;s.x+=uCx;' +
    'float fade=smoothstep(0.,.5,d)*smoothstep(L,L*.72,d);float fl=a.w*8.5/(.10+z*z*.085);float I=min(fl,1.6)*fade*uA;float r=clamp(sqrt(fl)*1.35,.95,3.4)*uPx;' +
    'if(uMode>.5)I*=.95*(1.-b.w)*smoothstep(.0,.02,uS);c=vec4(b.rgb*I,1.);gl_PointSize=min(r*2.2,48.);gl_Position=vec4(s,0.,1.);if(z<.05)gl_Position=vec4(3.,3.,0.,1.);}';
  /* stars of the galaxy */
  var GPV = '#version 300 es\nprecision highp float;layout(location=0)in vec4 a;layout(location=1)in vec4 b;uniform vec2 uRes;uniform float uCx,uA,uPx,uRot,uDist;uniform mat3 uM;uniform vec3 uTg;out vec4 c;' +
    'void main(){float k=cos(uRot),s=sin(uRot);vec3 p=vec3(a.x*k-a.y*s,a.x*s+a.y*k,a.z);p=uM*(p-uTg);float z=uDist-p.z;float m=min(uRes.x,uRes.y);vec2 q=2.2*p.xy/max(z,.001)*m/uRes;q.x+=uCx;' +
    'float fl=a.w/(.10+z*z*.18);float r=clamp(sqrt(fl)*1.2,1.,3.2)*uPx;c=vec4(b.rgb*min(fl,1.5)*uA*smoothstep(.0,.12,z),1.);gl_PointSize=min(r*2.1,48.);gl_Position=vec4(q,0.,1.);if(z<.004)gl_Position=vec4(3.,3.,0.,1.);}';
  var PTF = '#version 300 es\nprecision highp float;in vec4 c;uniform float uMode;out vec4 o;void main(){float k=1.;if(uMode<.5){vec2 p=gl_PointCoord*2.-1.;float d=dot(p,p);if(d>1.)discard;k=exp(-d*3.4)*(1.-d);}o=vec4(c.rgb*k*1.25,0.);}';

  function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }
  function prog(v, f, name) {
    var p = gl.createProgram(), a = sh(gl.VERTEX_SHADER, v), b = sh(gl.FRAGMENT_SHADER, f);
    gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error('NLSpace ' + name, gl.getShaderInfoLog(a), gl.getShaderInfoLog(b), gl.getProgramInfoLog(p));
    var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
    for (var i = 0; i < n; i++) { var nm = gl.getActiveUniform(p, i).name; u[nm] = gl.getUniformLocation(p, nm); }
    return { p: p, u: u };
  }
  var P1 = prog(FSV, PLANET, 'planet'), P2 = prog(FSV, GAL, 'galaxy'), P3 = prog(STV, PTF, 'stars'), P4 = prog(GPV, PTF, 'galaxy stars');

  /* ---------- data ---------- */
  var seed = 20261231;
  function rnd() { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  function gs() { return Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(6.2831853 * rnd()); }

  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  var nt = gl.createTexture(), nd = new Uint8Array(32768); for (var i = 0; i < 32768; i++) nd[i] = rnd() * 256;
  gl.bindTexture(gl.TEXTURE_3D, nt); gl.texImage3D(gl.TEXTURE_3D, 0, gl.R8, 32, 32, 32, 0, gl.RED, gl.UNSIGNED_BYTE, nd);
  [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT], [gl.TEXTURE_WRAP_R, gl.REPEAT]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_3D, q[0], q[1]); });
  gl.bindTexture(gl.TEXTURE_3D, null); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);

  function tint(t) { // t 0 warm .. 1 blue, natural star colours
    var a = [1, .72, .46], b = [1, .95, .88], c = [.68, .79, 1], k = t < .5 ? t * 2 : (t - .5) * 2, x = t < .5 ? a : b, y = t < .5 ? b : c;
    return [x[0] + (y[0] - x[0]) * k, x[1] + (y[1] - x[1]) * k, x[2] + (y[2] - x[2]) * k];
  }
  function vao(arr) {
    var v = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 16);
    gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, null); return v;
  }
  /* near stars: first the points, then the pairs for the streaks */
  var NS = low ? 3600 : 9000, NL = low ? 700 : 2000, sa = new Float32Array((NS + NL * 2) * 8), o = 0;
  function star(x, y, z, m, c, e) { sa[o++] = x; sa[o++] = y; sa[o++] = z; sa[o++] = m; sa[o++] = c[0]; sa[o++] = c[1]; sa[o++] = c[2]; sa[o++] = e; }
  var keep = [];
  for (i = 0; i < NS; i++) {
    var z = rnd() * 12, sx = (rnd() * 2 - 1) * 9.5, sy = (rnd() * 2 - 1) * 7.5, mg = .05 + .15 * Math.pow(rnd(), 3) + (rnd() < .035 ? .55 * rnd() : 0), cc = tint(Math.min(1, Math.max(0, .55 + gs() * .24)));
    star(sx, sy, z, mg, cc, 0); if (i < NL) keep.push([sx, sy, z, mg, cc]);
  }
  keep.forEach(function (k) { star(k[0], k[1], k[2], k[3], k[4], 0); star(k[0], k[1], k[2], k[3], k[4], 1); });
  var SV = vao(sa);

  var PIT = 4.05, SUN0 = [0, 0, 0];
  (function () { var r = .50, th = Math.log(r / .23) * PIT + .42 + Math.PI; SUN0 = [r * Math.cos(th), r * Math.sin(th), .004]; })();
  var NG = low ? 10400 : 36000, ga = new Float32Array(NG * 8); o = 0;
  for (i = 0; i < NG; i++) {
    var u = rnd(), x, y, zz, m2, c2, r, th;
    if (i % 4 === 0) { r = .15 * (.25 + rnd()); x = SUN0[0] + gs() * r; y = SUN0[1] + gs() * r; zz = gs() * .013; m2 = .012 + .05 * Math.pow(rnd(), 4); c2 = tint(Math.min(1, Math.max(0, .55 + gs() * .22))); ga[o++] = x; ga[o++] = y; ga[o++] = zz; ga[o++] = m2; ga[o++] = c2[0]; ga[o++] = c2[1]; ga[o++] = c2[2]; ga[o++] = 0; continue; }
    if (u < .17) { // bar and bulge
      var bx = gs() * .135, by = gs() * .040, bz = gs() * .040, ca = Math.cos(.45), sb = Math.sin(.45);
      x = bx * ca - by * sb; y = bx * sb + by * ca; zz = bz; c2 = tint(.08 + rnd() * .34); m2 = .10 + .20 * Math.pow(rnd(), 3);
    } else {
      do { r = -Math.log(1 - rnd() * .97) * .30 + .05; } while (r > 1.18 || r < .1);
      if (u < .80) { // arms
        var big = rnd() < .66; th = Math.log(r / .23) * PIT + (rnd() < .5 ? 0 : Math.PI) + (big ? 0 : Math.PI / 2) + gs() * (big ? .25 : .20) + gs() * .05 / r;
        var y1 = rnd(); c2 = tint(.52 + .46 * y1); m2 = .10 + .22 * Math.pow(rnd(), 3) + (rnd() < .035 ? .75 * rnd() : 0);
      } else { th = rnd() * 6.2832; c2 = tint(.2 + rnd() * .5); m2 = .07 + .14 * Math.pow(rnd(), 3); }
      x = r * Math.cos(th); y = r * Math.sin(th); zz = gs() * .012;
    }
    ga[o++] = x; ga[o++] = y; ga[o++] = zz; ga[o++] = m2; ga[o++] = c2[0]; ga[o++] = c2[1]; ga[o++] = c2[2]; ga[o++] = 0;
  }
  var GV = vao(ga), EV = gl.createVertexArray();

  /* ---------- Earth map ---------- */
  var tex = gl.createTexture(), has = 0;
  gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([40, 0, 40, 255])); gl.bindTexture(gl.TEXTURE_2D, null);
  var ready = new Promise(function (done) {
    var im = new Image();
    im.onload = function () {
      try {
        gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.bindTexture(gl.TEXTURE_2D, null); has = 1;
      } catch (e) { console.warn('NLSpace map', e); }
      done();
    };
    im.onerror = function () { done(); };
    im.src = base + 'earth.jpg';
  });

  /* ---------- camera ---------- */
  function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ss(a, b, x) { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }
  function curve(k) { // monotone cubic through the keys, values in log scale
    var n = k.length, h = [], s = [], m = [], i;
    for (i = 0; i < n - 1; i++) { h[i] = k[i + 1][0] - k[i][0]; s[i] = (Math.log(k[i + 1][1]) - Math.log(k[i][1])) / h[i]; }
    m[0] = s[0]; m[n - 1] = s[n - 2];
    for (i = 1; i < n - 1; i++) m[i] = s[i - 1] * s[i] <= 0 ? 0 : 3 * (h[i - 1] + h[i]) / ((2 * h[i] + h[i - 1]) / s[i - 1] + (h[i] + 2 * h[i - 1]) / s[i]);
    return function (x) {
      if (x <= k[0][0]) return k[0][1]; if (x >= k[n - 1][0]) return k[n - 1][1];
      var i = 0; while (x > k[i + 1][0]) i++;
      var t = (x - k[i][0]) / h[i], a = Math.log(k[i][1]), b = Math.log(k[i + 1][1]), t2 = t * t, t3 = t2 * t;
      return Math.exp(a * (2 * t3 - 3 * t2 + 1) + m[i] * h[i] * (t3 - 2 * t2 + t) + b * (3 * t2 - 2 * t3) + m[i + 1] * h[i] * (t3 - t2));
    };
  }
  var Dp = curve([[0, .11], [.03, .20], [.08, .46], [.14, 1.12], [.20, 2.35], [.26, 2.85], [.40, 3.10], [.455, 9], [.50, 27.9], [.53, 52], [.62, 1000], [.72, 4e4], [.80, 2e6]]);
  var Gd = curve([[.62, .012], [.70, .05], [.78, .30], [.86, 1.05], [1, 2.38]]);
  var Alt = curve([[.50, 2.10], [.60, .95], [.70, .22], [.80, .034], [.90, .0085], [1, .0045]]);
  var Pd = (function () { // dive -> place on the main path
    var k = [[0, 1], [.12, .90], [.22, .775], [.34, .64], [.42, .535], [.50, .40]];
    var c = curve(k.map(function (q) { return [q[0], Math.exp(q[1])]; })); return function (d) { return Math.log(c(d)); };
  })();

  function mul(a, b) { var r = [], i, j; for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) r[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]; return r; } // row-major
  function rx(a) { var c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function ry(a) { var c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rz(a) { var c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function tr(m) { return [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]]; }
  function app(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }
  function col(m) { return new Float32Array(tr(m)); } // GL wants columns
  var RAD = Math.PI / 180, WED = col(mul(rx(.17), rz(.24)));
  var LS = (function () { var v = [.50, .20, -.84], l = Math.hypot(v[0], v[1], v[2]); return v.map(function (x) { return x / l; }); })();
  var GM = mul(rz(-.30), rx(-1.02)); // galaxy space -> camera space
  var GI = tr(GM);

  function common(P, time, w, h, cx) { gl.useProgram(P.p); gl.uniform2f(P.u.uRes, w, h); gl.uniform1f(P.u.uCx, cx); if (P.u.uT) gl.uniform1f(P.u.uT, time % 1000); if (P.u.uN) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_3D, nt); gl.uniform1i(P.u.uN, 1); } }

  function paint(p, d, time, w, h, cx) {
    time = time || 0; cx = cx || 0;
    var fall = d > .5 ? d : 0, alt = fall ? Alt(d) : 0, D = fall ? 1 + alt : Dp(p);
    var U = P1.u, m = Math.min(w, h), dpx = Math.max(.75, m / 760);
    gl.viewport(0, 0, w, h); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.SCISSOR_TEST); gl.disable(gl.STENCIL_TEST); gl.colorMask(true, true, true, true); gl.depthMask(false);
    gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD);

    var gA = ss(.755, .875, p), gP = ss(.68, .80, p), rot = .22 * Math.sin(time * .022);
    /* galaxy */
    var c0 = Math.cos(rot), s0 = Math.sin(rot), sun = [SUN0[0] * c0 - SUN0[1] * s0, SUN0[0] * s0 + SUN0[1] * c0, SUN0[2]];
    var e = ss(.76, .97, p), nr = app(GI, [0, -1, 0]), gd = Gd(p), tg = [sun[0] * (1 - e) + nr[0] * .20 * e, sun[1] * (1 - e) + nr[1] * .20 * e, sun[2] * (1 - e)];
    var sc = app(GM, [sun[0] - tg[0], sun[1] - tg[1], sun[2] - tg[2]]), sz = Math.max(gd - sc[2], .001);
    api.sun[0] = F * sc[0] / sz * m / w + cx; api.sun[1] = F * sc[1] / sz * m / h;
    gl.blendFunc(gl.ONE, gl.ONE);
    if (gP > .001 && !fall) {
      var cam = app(GI, [0, 0, gd]); cam = [cam[0] + tg[0], cam[1] + tg[1], cam[2] + tg[2]];
      /* turn the camera instead of the pattern */
      var RZ = rz(-rot), cr = app(RZ, cam);
      common(P2, time, w, h, cx); gl.uniformMatrix3fv(P2.u.uInv, false, col(mul(RZ, GI))); gl.uniform3f(P2.u.uCam, cr[0], cr[1], cr[2]); gl.uniform1f(P2.u.uA, gA);
      gl.bindVertexArray(EV); gl.drawArrays(gl.TRIANGLES, 0, 3);
      common(P4, time, w, h, cx); gl.uniform1f(P4.u.uMode, 0); gl.uniform1f(P4.u.uA, gP * 1.25 * (low ? 1.5 : 1)); gl.uniform1f(P4.u.uPx, dpx); gl.uniform1f(P4.u.uRot, rot); gl.uniform1f(P4.u.uDist, gd);
      gl.uniformMatrix3fv(P4.u.uM, false, col(GM)); gl.uniform3f(P4.u.uTg, tg[0], tg[1], tg[2]);
      gl.bindVertexArray(GV); gl.drawArrays(gl.POINTS, 0, NG);
    }
    /* near stars */
    var sA = ss(.20, .38, p) * (1 - .86 * ss(.76, .90, p)) * (fall ? 1 - ss(.52, .66, d) : 1);
    if (sA > .002) {
      var trip = ss(.56, .84, p), zc = 30 + trip * 15, stk = .55 * ss(.60, .68, p) * (1 - ss(.76, .85, p)) * (d > 0 ? 2.1 : 1);
      common(P3, time, w, h, cx); gl.uniform1f(P3.u.uZ, zc); gl.uniform1f(P3.u.uS, stk); gl.uniform1f(P3.u.uA, sA); gl.uniform1f(P3.u.uPx, dpx); gl.uniform1f(P3.u.uMode, 0);
      gl.bindVertexArray(SV); gl.drawArrays(gl.POINTS, 0, NS);
      if (stk > .003) { gl.uniform1f(P3.u.uMode, 1); gl.drawArrays(gl.LINES, NS, NL * 2); }
    }
    /* Earth, Moon, Sun */
    var sunI = ss(.415, .50, p) * (1 - ss(.70, .84, p)), glow = 1 - .93 * ss(.57, .70, p);
    if (p < .84 || fall) {
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      common(P1, time, w, h, cx);
      var wob = fall ? 0 : Math.sin(time * .05) * 1.4 * RAD * ss(.2, .4, p) * (d > 0 ? 1 - ss(.38, .5, d) : 1);
      /* geographic axes: x = sin lon, y = north, z = cos lon. Kyiv faces the camera */
      gl.uniformMatrix3fv(U.uGeo, false, col(mul(ry(30.52 * RAD + wob), rx(-50.45 * RAD))));
      gl.uniformMatrix3fv(U.uWed, false, WED);
      gl.uniform1f(U.uD, D); gl.uniform1f(U.uAlt, fall ? alt : Math.max(D - 1, .4)); gl.uniform1f(U.uW, fall ? 0 : 1.02 * (1 - ss(.205, .365, p)));
      gl.uniform1f(U.uHeat, fall ? 0 : 1 - ss(.031, .078, p)); gl.uniform1f(U.uHas, has); gl.uniform1f(U.uFade, 1);
      gl.uniform1f(U.uCloud, fall ? ss(.74, .965, d) : 0); gl.uniform1f(U.uFlat, fall ? ss(.90, 1, d) : 0);
      gl.uniform1f(U.uSunI, fall ? 0 : sunI); gl.uniform1f(U.uGlow, glow);
      gl.uniform3f(U.uL, LS[0], LS[1], LS[2]); gl.uniform3f(U.uSun, 170, 74, -150); gl.uniform3f(U.uMoon, .50, .40, 26);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(U.uTex, 0);
      gl.bindVertexArray(EV); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.bindVertexArray(null); gl.disable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ZERO); gl.depthMask(true);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_3D, null); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, null); gl.useProgram(null);
  }

  var api = {
    ready: ready, sun: [0, 0],
    draw: function (p, time, w, h, cx) { paint(cl(p), 0, time, w, h, cx); },
    dive: function (d, time, w, h, cx) { d = cl(d); paint(d > .5 ? .40 : Pd(d), d, time, w, h, cx); }
  };
  return api;
};
