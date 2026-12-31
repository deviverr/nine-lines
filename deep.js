/* NLDeep: the fall through a round shaft, from under the house to the inner core.
   One full-screen pass, the shaft wall is solved analytically. */
(function () {
  'use strict';
  var K = 2.0, LEN = 120;
  function D(p) { return LEN * (Math.exp(K * p) - 1) / (Math.exp(K) - 1); }
  function f(x) { var s = x.toFixed(4); return s.indexOf('.') < 0 ? s + '.0' : s; }
  var B = [0.08, 0.20, 0.30, 0.42, 0.58, 0.72, 0.88].map(function (p) { return D(p) + 1.7; });
  var ZM = D(0.385) + 0.75;

  var VS = '#version 300 es\nvoid main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.-1.,0.,1.);}';

  function FS(low) {
    return `#version 300 es
precision highp float; precision highp int;
uniform vec2 uRes; uniform float uP,uT,uCx,uD,uCore; uniform vec4 uCam; uniform vec4 uL;
out vec4 o;
#define OCT ${low ? 3 : 4}
#define STEPS ${low ? 2 : 3}
const float TAU=6.2831853;
const float B1=${f(B[0])},B2=${f(B[1])},B3=${f(B[2])},B4=${f(B[3])},B5=${f(B[4])},B6=${f(B[5])},B7=${f(B[6])},ZM=${f(ZM)};
float gFoot;
vec2 h2(vec2 i,float N){i.x=mod(i.x,N);uvec2 q=uvec2(ivec2(i))*uvec2(1597334673U,3812015801U);uint n=(q.x^q.y)*1597334673U;n^=n>>15;return vec2(uvec2(n*1597334673U,n*3812015801U))*(1./4294967295.);}
float h1(vec2 i){uvec2 q=uvec2(ivec2(i))*uvec2(1597334673U,3812015801U);uint n=(q.x^q.y)*1597334673U;n^=n>>15;return float(n*2654435769U)*(1./4294967295.);}
// gradient noise, periodic in x with period N: value and its derivative
vec3 gn(vec2 p,float N){
  vec2 i=floor(p),f=p-i,u=f*f*f*(f*(f*6.-15.)+10.),du=30.*f*f*(f*(f-2.)+1.);
  vec2 ga=h2(i,N)*2.-1.,gb=h2(i+vec2(1,0),N)*2.-1.,gc=h2(i+vec2(0,1),N)*2.-1.,gd=h2(i+vec2(1,1),N)*2.-1.;
  float a=dot(ga,f),b=dot(gb,f-vec2(1,0)),c=dot(gc,f-vec2(0,1)),d=dot(gd,f-vec2(1,1)),k=a-b-c+d;
  return vec3(a+u.x*(b-a)+u.y*(c-a)+u.x*u.y*k, ga+u.x*(gb-ga)+u.y*(gc-ga)+u.x*u.y*(ga-gb-gc+gd)+du*(u.yx*k+vec2(b,c)-a));
}
// layered noise on the wall; w = (angle, depth) in turns; result: value, slope along the wall
vec3 fb(vec2 w,float N,float gain,int oct){
  vec3 s=vec3(0);float am=.62,sh=.37;
  for(int i=0;i<4;i++){
    if(i>=oct)break;
    vec2 q=w*N;q.x+=sh*q.y;q.y+=17.3*float(i)+N;
    float fd=1.-smoothstep(.35,1.1,gFoot*N/TAU);
    if(fd>.0){vec3 n=gn(q,N);s+=am*fd*vec3(n.x,vec2(n.y,n.z+sh*n.y)*N/TAU);}
    N*=4.;am*=gain*.86;sh=-sh*.7;
  }
  return s;
}
// cells: distance to nearest, second nearest, vector to nearest centre
vec4 vor(vec2 p,float N,float J,out vec2 id){
  vec2 i=floor(p),f=p-i;float a=9.,b=9.;vec2 v=vec2(0);id=i;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec2 g=vec2(x,y),c=g+.5-.5*J+J*h2(i+g,N)-f;float d=dot(c,c);
    if(d<a){b=a;a=d;v=c;id=i+g;}else if(d<b)b=d;
  }
  id.x=mod(id.x,N);return vec4(sqrt(a),sqrt(b),v);
}
vec3 heat(float x){x=max(x,0.);return vec3(.92,.155,.014)*x+vec3(.28,.30,.035)*x*x+vec3(0.,.05,.07)*x*x*x;}
vec4 cyl(vec3 ro,vec3 rd,vec3 pa,vec3 ba,float len,float ra){
  vec3 oc=ro-pa;float bd=dot(ba,rd),bo=dot(ba,oc),k2=1.-bd*bd,k1=dot(oc,rd)-bo*bd,k0=dot(oc,oc)-bo*bo-ra*ra,h=k1*k1-k2*k0;
  if(h<0.)return vec4(-1);h=sqrt(h);float t=(-k1-h)/k2,y=bo+t*bd;
  if(y>0.&&y<len)return vec4(t,(oc+t*rd-ba*y)/ra);
  t=((y<0.?0.:len)-bo)/bd;if(abs(k1+k2*t)<h)return vec4(t,ba*sign(y));return vec4(-1);
}
float amp(float z){return .0+.085*smoothstep(B1-.2,B1+.5,z)-.03*smoothstep(B2-.5,B2+.5,z)+.05*smoothstep(B4-.6,B4+.6,z)+.05*smoothstep(B6-1.,B6+3.,z);}
void main(){
  float sq=sqrt(uRes.x*uRes.y),px=2./sq;
  vec2 uv=(gl_FragCoord.xy*2.-uRes)/sq;uv.x-=uCx*uRes.x/sq;
  vec2 sc=uv;float r=length(uv);
  uv=vec2(uv.x*uCam.z-uv.y*uCam.w,uv.x*uCam.w+uv.y*uCam.z);
  vec2 d=uv,oo=uCam.xy;
  float A=max(dot(d,d),1e-6),Bq=dot(oo,d),C=dot(oo,oo);
  #define HIT(R) ((-Bq+sqrt(max(Bq*Bq-A*(C-(R)*(R)),0.)))/A)
  float t=HIT(1.),a=0.,am=0.;vec3 rel=vec3(0);vec2 pw;
  for(int i=0;i<STEPS;i++){
    pw=oo+d*t;a=atan(pw.y,pw.x)/TAU;
    float z=min(uD+t,400.);am=amp(z);
    vec2 q=vec2(a*8.+z*.21,z*1.05);rel=gn(q,8.);
    t=HIT(1.+am*rel.x*1.6);
  }
  float zz=uD+t;pw=oo+d*t;
  gFoot=t*t*px*.8;
  vec2 w=vec2(a+1.,zz/TAU);
  float ca=cos(a*TAU),sa=sin(a*TAU);
  vec3 er=vec3(ca,sa,0),ea=vec3(-sa,ca,0);
  vec2 g=am*1.6*vec2(rel.y*8./TAU,rel.z*1.05+rel.y*.21);   // slope of the wall
  vec3 alb=vec3(.2),emi=vec3(0),spc=vec3(0);float gl=18.,ao=1.;
  vec3 P=vec3(pw,t),V=-normalize(vec3(d,1.));
  bool custom=false;vec3 N=vec3(0);
  float far=smoothstep(26.,9.,t);
  float zb=zz+.95*rel.x*step(B1-1.,zz);
  if(zz>B1-1.){vec3 j=gn(vec2(w.x*41.+rel.x*2.,w.y*26.),41.);zb+=.30*j.x+.10*gn(vec2(w.x*173.+j.y,w.y*150.),173.).x;}

  // ---- the metro tunnel crosses the shaft
  float ty=.62;vec2 mt=vec2(pw.y-ty,zz-ZM);float winL=0.;
  bool nearM=abs(uD-ZM)<13.;float mf=smoothstep(9.5,4.,abs(uD-ZM));
  if(nearM){
    float inT=dot(mt,mt);
    float tm=t;bool open=inT<1.21;
    if(open){ // continue inside the tunnel
      vec2 q=vec2(oo.y-ty,uD-ZM),e=vec2(d.y,1.);float qa=dot(e,e),qb=dot(q,e),qc=dot(q,q)-1.21;
      tm=(-qb+sqrt(max(qb*qb-qa*qc,0.)))/qa;
    }
    float run=uT*2.6+uP*30.;
    // carriage: side plane y=.36 and the roof
    float ts=(.36-oo.y)/max(d.y,1e-5),zs=uD+ts-ZM,xs=oo.x+d.x*ts;
    float tr=(ZM-.62)-uD,yr=oo.y+d.y*tr,xr=oo.x+d.x*tr;
    if(d.y>0.&&ts>0.&&ts<tm&&abs(zs)<.62){
      custom=true;t=ts;N=vec3(0,-1,0);P=vec3(oo+d*ts,ts);
      float x=xs+run,cx=x/3.2,ci=floor(cx),cf=fract(cx)*3.2;
      float wx=abs(fract(cf/.78)-.5)*.78;float bl=.02+.03;
      float win=smoothstep(.29,.29-bl,wx)*smoothstep(-.40,-.36,zs)*smoothstep(.02,-.02,zs);
      float gap=smoothstep(.06,.10,cf)*smoothstep(3.14,3.10,cf);
      win*=gap;
      alb=mix(vec3(.026,.043,.060),vec3(.20,.20,.19),smoothstep(.08,.10,zs)*smoothstep(.20,.18,zs))*gap+.01;
      float ins=.62+.38*smoothstep(-.12,-.36,zs)-.30*smoothstep(.02,.0,abs(zs+.27))-.34*smoothstep(-.10,-.06,zs)*step(.25,fract(cf*1.28+.2))-.22*smoothstep(.02,.008,abs(fract(cf*1.28+.12)-.5)*.78);
      emi=vec3(1.,.64,.29)*win*ins*.90*mf*(.85+.3*h1(vec2(ci,3.)));
      spc=vec3(.25);gl=30.;gFoot=ts*px;
    }else if(tr>0.&&tr<tm&&yr>.36&&yr<1.5){
      custom=true;t=tr;N=vec3(0,0,-1);P=vec3(oo+d*tr,tr);
      float x=xr+run,cf=fract(x/3.2)*3.2;
      vec3 dn=gn(vec2(x*2.,yr*9.),4096.);alb=vec3(.062,.068,.071)*(.8+.9*dn.x)*(.72+.4*smoothstep(.02,.0,abs(fract(yr*7.)-.5)-.44))*smoothstep(.05,.09,cf)*smoothstep(3.15,3.11,cf);
      alb*=1.-.5*smoothstep(.12,.10,abs(yr-.9))*smoothstep(.3,.28,abs(cf-1.6));
      spc=vec3(.10);gl=12.;
    }else if(open){
      custom=true;t=tm;P=vec3(oo+d*tm,tm);
      vec2 q=vec2(P.y-ty,uD+tm-ZM);float an=atan(q.y,q.x);N=vec3(0,-q/1.1);
      float rb=abs(fract(P.x/.34)-.5)*.34,sg=abs(fract(an/TAU*10.)-.5)/10.*TAU*1.1;
      float rib=smoothstep(.035,.02,min(rb,sg));
      N=normalize(N+vec3((fract(P.x/.34)-.5)*.6,0,0));
      vec3 n=gn(vec2(P.x*5.,an*6.),4096.);
      alb=vec3(.21,.20,.185)*(.55+.6*rib)*(1.+n.x*.5);
      float lp=exp(-26.*(pow(abs(fract(P.x/2.2)-.5)*2.2,2.)+pow(q.y+.55,2.))*1.);
      emi=mf*vec3(1.,.66,.32)*(lp*.7+.035)*step(q.x,.8)*exp(-abs(P.x)*.12);
      if(q.y>.72){alb=vec3(.10,.095,.09)*(1.+n.x);float rl=min(abs(P.y-.35),abs(P.y-1.05));emi+=mf*vec3(.55,.42,.27)*.30*smoothstep(.03,.012,rl);}
    }
    winL=mf*exp(-pow((zz-ZM+.1)*1.15,2.))*smoothstep(.5,-.6,pw.y)*(.62+.38*sin((pw.x*.6+run)*TAU/.78));
  }

  if(!custom){
  float Nn=zb<B1?22.:zb<B2?15.:zb<B3?13.:zb<B4?12.:zb<B6?11.:9.;
  float Ng=zb<B1?.5:zb<B2?.56:zb<B3?.5:zb<B4?.54:zb<B5?.52:zb<B6?.55:zb<B7?.52:.54;
  vec2 wq=w,id=vec2(0);vec3 n1=vec3(0);vec4 v=vec4(1);
  if(zb>=B6){float ou=step(B7,zb),tq=uT*mix(.05,.09,ou);
    n1=gn(mix(vec2(w.x*5.+w.y*.7,w.y*3.6-tq),vec2(w.x*4.+w.y*.9+tq*.3,w.y*1.5-tq),ou),mix(5.,4.,ou));
    wq=mix(w+n1.yz*.012-vec2(0,tq*.10),vec2(w.x+n1.y*.035,w.y*.42+n1.z*.05-tq*.18),ou);}
  vec3 n=fb(wq,Nn,Ng,OCT);
  if(zb>=B1&&zb<B6&&(zb<B3||zb>=B4)){
    vec2 vp=w*12.+vec2(n.x*.10,0);float vn=12.,vj=.46;
    if(zb>=B5){vp=vec2(w.x*19.+rel.x*.5,w.y*12.+n.x*.55);vn=19.;vj=.95;}
    else if(zb>=B4){vp=w*58.+n.yz*.010+vec2(n.x*.7+rel.y*.55,n.x+rel.z*.55);vn=58.;vj=.95;}
    else if(zb>=B2){vp=w*11.+vec2(0,.4);vn=11.;vj=.34;}
    v=vor(vp,vn,vj,id);}
  if(zb<B1){
    // ---- concrete lift shaft
    float rg=zz/1.55,ri=floor(rg);float ax=a*6.+.5*mod(ri,2.);
    float dz=(fract(rg)-.5)*1.55,da=(fract(ax)-.5)*TAU/6.;
    vec3 st=gn(vec2(w.x*34.,w.y*4.),34.);
    float pid=h1(vec2(floor(mod(ax,6.)),ri));
    float ez=.775-abs(dz),ex=TAU/12.-abs(da);float e=min(ez,ex);
    float gr=smoothstep(.030,.008,e);
    alb=vec3(.27,.262,.248)*(.66+.34*pid)*(1.+.55*n.x)*(1.-.30*smoothstep(.0,.6,st.x));
    alb=mix(alb,vec3(.15,.095,.06),.75*smoothstep(.02,.55,st.x+.3*n.x)*smoothstep(1.2,.0,.775+dz));
    alb*=1.-.86*gr;ao=1.-.25*smoothstep(.14,.0,e);
    g+=-n.yz*.0045;g+=vec2(sign(da)*step(ex,ez),sign(dz)*step(ez,ex))*smoothstep(.05,.02,e)*(1.-gr)*.45;
    spc=vec3(.05);gl=10.;
    float br=smoothstep(B1-.10,B1-.02,zb);alb*=1.-.6*br;
  }else if(zb<B2){
    // ---- frozen soil
    
    float k=(zb-B1)/(B2-B1);
    alb=mix(vec3(.105,.070,.045),vec3(.20,.135,.080),clamp(.5+n.x*1.1+k*.35,0.,1.));
    alb*=.8+.35*smoothstep(-.3,.3,rel.x);
    g+=-n.yz*.034;ao=clamp(.72+n.x*1.1,.22,1.);
    vec2 hh=h2(id+7.,12.);
    float rs=.075+.16*hh.x*hh.x+.05*hh.y;
    if(hh.y>.44){ // stones
      vec2 q=v.zw;float c=cos(hh.x*40.),s=sin(hh.x*40.);q=mat2(c,s,-s,c)*q;q.y*=1.35;
      float dd=length(q)*(1.+.28*sin(atan(q.y,q.x)*3.+hh.x*30.)*.5)+n.x*.06;float m=smoothstep(rs,rs-.035,dd);
      ao*=1.-.55*smoothstep(rs+.12,rs,dd)*(1.-m);
      vec3 sc2=mix(vec3(.100,.096,.092),vec3(.165,.132,.100),fract(hh.x*7.))*(.60+1.5*n.x+.45*hh.y);
      alb=mix(alb,sc2,m);g=mix(g,v.zw*(1.9/rs)*-.36*-1.+-n.yz*.018,m);ao=mix(ao,1.-.5*smoothstep(.5*rs,rs,dd),m);spc+=.05*m;
    }else if(hh.y<.12&&k<.7){ // old bricks
      vec2 q=v.zw;float c=cos(hh.x*6.),s=sin(hh.x*6.);q=mat2(c,s,-s,c)*q;
      vec2 b=abs(q)-vec2(.25,.115);float dd=max(b.x,b.y)+n.x*.055+.02;float m=smoothstep(.0,-.03,dd);
      ao*=1.-.5*smoothstep(.10,.0,dd)*(1.-m);
      alb=mix(alb,mix(vec3(.175,.062,.036),vec3(.15,.12,.095),smoothstep(.0,.4,n.x))*(.8+.9*n.x),m*.94);g=mix(g,-n.yz*.02+mix(vec2(0.,sign(q.y)),vec2(sign(q.x),0.),step(b.y,b.x))*smoothstep(-.05,0.,dd)*-.6,m);
    }
    // roots
    vec3 rt=gn(vec2(w.x*9.+n.x*.10+w.y*2.,w.y*2.6+n.x*.06),9.);
    float rl=abs(rt.x)/max(length(rt.yz*vec2(9.,2.6)/TAU),.25);
    float th=(.022*(1.1-k)+.004)*(.55+.9*smoothstep(-.4,.5,rel.x));float m=smoothstep(th,th*.55,rl)*step(k,.8);
    ao*=1.-.5*smoothstep(th*2.6,th,rl)*step(k,.8);
    alb=mix(alb,vec3(.175,.108,.062)*(.45+.65*smoothstep(th,.0,rl)+1.2*n.x),m);g=mix(g,g*.35-vec2(sign(rt.x)*rt.y,sign(rt.x)*rt.z)*.35*smoothstep(.2*th,th,rl),m);ao=mix(ao,1.,m*.7);
    // frost in the upper part
    float fr=smoothstep(.45,.0,k)*smoothstep(-.05,.35,n.x+.25*rel.x);
    alb=mix(alb,vec3(.36,.40,.44),fr*.68);spc+=fr*.30;gl=mix(18.,46.,fr);
  }else if(zb<B3){
    // ---- sand over blue-grey clay
    float k=(zb-B2)/(B3-B2);
    
    vec3 b1=gn(vec2(w.x*5.,zz*3.1+n.x*.8),5.);vec3 b2=gn(vec2(w.x*7.,zz*9.5+n.x*1.4),7.);
    float cl=smoothstep(.36,.44,k+.10*b1.x+.05*n.x);
    vec3 sand=mix(vec3(.300,.232,.150),vec3(.150,.098,.056),clamp(.5+b2.x*1.5+b1.x*.8,0.,1.));
    vec3 clay=mix(vec3(.098,.118,.132),vec3(.215,.230,.230),clamp(.5+b1.x*1.0+b2.x*.45,0.,1.));
    alb=mix(sand,clay,cl)*(1.+.45*n.x);
    g+=-n.yz*mix(.013,.009,cl)-vec2(0,b1.z*3.1*.045+b2.z*9.5*.010);ao=clamp(.85+b1.x*.45+n.x*.4,.3,1.);
    spc=vec3(.03+.09*cl);gl=mix(8.,16.,cl);
    vec2 hh=h2(id+3.,11.);
    if(cl>.5){
      float c=cos(hh.x*50.),s=sin(hh.x*50.);vec2 q=mat2(c,s,-s,c)*v.zw;
      if(hh.y>.60){ // ammonite
        float ra=.10+.17*hh.x*hh.x+.03*hh.y,rr=length(q)/ra+n.x*.05,th=atan(q.y,q.x);
        float m=smoothstep(1.,.95,rr)*smoothstep(.20,.02,n.x+q.x*.9);
        if(m>0.){
          float ph=log(max(rr,.03))*1.75-th/TAU;float fw=fract(ph),tb=sin(fw*3.1416);
          float ribs=sin(th*26.+rr*7.);
          float hgt=sqrt(max(tb,0.));
          vec2 dir=-v.zw/max(length(v.zw),1e-3);
          alb=mix(alb,mix(vec3(.075,.070,.064),vec3(.225,.200,.160),hgt)*(.80+.13*ribs*tb+1.5*n.x),m);
          g=mix(g,dir*cos(fw*3.1416)*-.75+vec2(-dir.y,dir.x)*cos(th*26.+rr*7.)*.35*tb-n.yz*.01,m);
          ao=mix(ao,.35+.65*hgt,m);spc=mix(spc,vec3(.16),m);
        }else ao*=1.-.5*smoothstep(1.25,1.,rr);
      }else if(hh.y<.24){ // shells
        float ra=.07+.08*hh.x;q.y+=ra*.55;float th=atan(q.x,q.y),rr=length(q)/(ra*1.5*(.72+.28*cos(th*1.6)));
        float m=smoothstep(1.,.93,rr)*smoothstep(1.35,1.2,abs(th));
        float rb=cos(th*22.);
        alb=mix(alb,vec3(.30,.275,.235)*(.72+.18*rb+.7*n.x)*(.8+.2*cos(rr*24.)),m);
        g=mix(g,vec2(cos(th),-sin(th))*sin(th*22.)*.35+v.zw*2.,m);
      }
    }
  }else if(zb<B4){
    // ---- stiff clay with stones and lining around the tunnel
    float k=(zb-B3)/(B4-B3);
    vec3 b1=gn(vec2(w.x*5.,zz*2.3+n.x*1.1),5.);
    alb=mix(vec3(.070,.073,.074),vec3(.165,.140,.112),clamp(.5+b1.x+n.x*.5+k*.2,0.,1.))*(1.+.5*n.x);
    alb=mix(vec3(.140,.156,.158)*(1.+.5*n.x),alb,smoothstep(-.02,.30,k+.25*n.x+.12*b1.x));
    g+=-n.yz*.024-vec2(0,b1.z*2.3*.05);ao=clamp(.8+n.x*.8+b1.x*.3,.25,1.);spc=vec3(.06);
    float ed=sqrt(dot(mt,mt))-1.1;
    if(nearM&&ed<.24){ // concrete collar of the tunnel mouth
      float m=smoothstep(.24,.21,ed+n.x*.05);alb=mix(alb,vec3(.20,.192,.178)*(.9+1.1*n.x),m);g=mix(g,-n.yz*.014,m);ao=mix(ao,.6+.4*smoothstep(.0,.1,ed),m);
    }
  }else if(zb<B5){
    // ---- granite
    
    
    
    vec2 hh=h2(id+11.,58.);float e=v.y-v.x;float sel=hh.x+rel.x*.35;
    vec3 c=mix(vec3(.235,.150,.128),vec3(.175,.176,.182),smoothstep(.36,.46,sel));c=mix(c,vec3(.29,.268,.245),smoothstep(.74,.80,sel));c=mix(c,vec3(.040,.038,.040),step(.90,hh.y)*.9);
    float fd=1.-smoothstep(.05,.17,gFoot);
    c=mix(vec3(.190,.156,.146),c*(.74+.46*fract(hh.y*9.)),fd*.64);c*=1.+1.1*n.x;c*=1.-.62*smoothstep(.10,.30,n.x*sin(hh.x*90.)+.10*hh.y);
    alb=c*(.8+.5*smoothstep(-.4,.4,rel.x));alb*=mix(1.,.80+.20*smoothstep(.0,.10,e),fd);
    g+=-n.yz*.024+(h2(id+29.,58.)-.5)*.34*fd;
    ao=clamp(.85+n.x*.7,.3,1.);
    vec3 cr=gn(vec2(w.x*6.+n.x*.7+w.y*1.7,w.y*4.6+n.x*.5),6.);
    float cl=abs(cr.x)/max(length(cr.yz*vec2(6.,4.6)/TAU),.3);
    float cm=smoothstep(.030,.006,cl+.012*n.x);alb*=1.-.85*cm;ao*=1.-.35*smoothstep(.11,.0,cl);
    float wet=smoothstep(.02,.40,gn(vec2(w.x*13.,w.y*2.),13.).x+.22*n.x+.10);
    alb*=1.-.35*wet;spc=vec3(.035+.16*wet);gl=mix(14.,40.,wet);
  }else if(zb<B6){
    // ---- hot basalt
    float k=(zb-B5)/(B6-B5);
    
    
    vec2 hh=h2(id+5.,19.);float e=abs(v.y-v.x+n.x*.055);
    alb=mix(vec3(.036,.034,.035),vec3(.088,.074,.067),hh.x)*(1.+1.1*n.x);
    g+=-n.yz*.034+(hh-.5)*.50;g+=v.zw*.5*smoothstep(.3,.0,e);
    ao=clamp(.8+n.x*.7,.2,1.)*(.35+.65*smoothstep(.0,.16,e));
    float hot=clamp(k*.80-.27+1.75*gn(vec2(w.x*7.,w.y*5.+uT*.01),7.).x+.5*n.x,0.,1.1);
    float ck=smoothstep(.020+.055*hot,.0,e);
    float pul=.86+.14*sin(uT*.6+hh.y*20.+zz);
    float fa=smoothstep(.05,.22,gFoot);float mt6=exp(-max(B6-zb,0.)*2.6);emi=heat(mix(ck*ck*.80,.10,fa)*hot*pul)+heat(.24*hot*exp(-e*7.))*.7+heat(.34*mt6*(.6+1.4*n.x));
    spc=vec3(.05);gl=16.;
  }else if(zb<B7){
    // ---- mantle
    float k=(zb-B6)/(B7-B6);float tt=uT*.05;
    
    
    float q=n1.x*.85+n.x*.75;                       // height of the plates
    float pl=smoothstep(-.44+.38*k,-.26+.38*k,q);
    vec3 cr=gn(vec2(w.x*17.+n.x*1.1,w.y*13.+n.x*1.1-tt*1.4),17.);
    float cl=abs(cr.x);
    float ht=mix(.50+.20*k,.006+.05*k,pl)+(.55*n.x+.25*n1.x)*(1.-pl)+pl*(.34*smoothstep(.075,.0,cl)*smoothstep(-.2,.3,n1.y*.5+k-.3)+.13*exp(-max(q+.26-.38*k,0.)*13.))+.30*exp(-max(zb-B6,0.)*2.2)*(.6+1.4*n.x);
    emi=heat(max(ht,0.));
    alb=vec3(.060,.042,.036)*(1.+1.3*n.x);g+=(-n.yz*.026-n1.yz*vec2(5.,3.6)/TAU*.12)*(.35+.65*pl);
    ao=1.;spc=vec3(.10)*pl;gl=14.;
  }else{
    // ---- outer core, liquid iron
    float tt=uT*.09;
    
    
    float ht=.46+1.05*n.x+.55*n1.x;
    float sk=smoothstep(.0,.55,n.x*.9+n1.x*.6);
    emi=heat(clamp(ht,.16,1.35))+vec3(.95,.60,.20)*sk*.55;
    alb=vec3(0.);g+=-n.yz*.02;
  }
  N=normalize(-er+g.x*ea+g.y*vec3(0,0,1));
  }

  // ---- light: weak lamp by the camera, the core from below
  float lampI=uL.x,coreI=uL.y;
  vec3 col=emi;
  vec3 L=vec3(.27,.20,-.12)-P;float d2=dot(L,L);L*=inversesqrt(d2);
  float at=lampI/(.80+d2*.34);
  float nl=max(dot(N,L)*.90+.10,0.);vec3 H=normalize(L+V);
  vec3 lc=vec3(1.,.90,.76);
  col+=lc*at*ao*(alb*nl*1.0+spc*pow(max(dot(N,H),0.),gl)*nl*(gl*.05+.35));
  float up=max(N.z*.95+.10,0.);
  vec3 cc=vec3(1.,.46,.17);
  vec3 H2=normalize(vec3(-pw*.35,1.)+V);
  col+=cc*coreI*ao*(alb*up*2.2+spc*pow(max(dot(N,H2),0.),gl)*.5)*mix(1.,.45,far);
  col+=alb*ao*uL.z*vec3(.75,.85,1.);
  if(nearM)col+=alb*vec3(1.,.76,.45)*winL*1.5*ao*(custom?.0:1.);

  // ---- things in the lift shaft: work lamp, rails, cables
  if(uD<B1+.5){
    vec3 lw=vec3(.60,.62,2.55-uD);vec3 Lw=lw-P;float dl=dot(Lw,Lw);Lw*=inversesqrt(dl);
    vec3 wc=vec3(1.,.66,.30);
    col+=wc*ao*alb*max(dot(N,Lw),0.)*.42/(.05+dl)*uL.w;
    for(int i=0;i<5;i++){
      bool rail=i<2;
      vec2 c=i==0?vec2(.80,-.42):i==1?vec2(-.80,.42):i==2?vec2(-.30,-.72):i==3?vec2(-.22,-.755):vec2(-.375,-.675);
      float rad=rail?.030:.010,tt=dot(c-oo,d)/A;vec2 e=oo+d*tt-c;float ds=length(e);
      float aa=px*tt*1.2;
      float m=smoothstep(rad+aa,rad-aa,ds)*step(tt,t)*step(0.,tt)*smoothstep(B1+.15,B1-.05,uD+tt);
      if(m>0.){
        float s=clamp(ds/rad,0.,1.)*sign(e.x*d.y-e.y*d.x);vec2 fd=-d*inversesqrt(A),pd=vec2(d.y,-d.x)*inversesqrt(A);
        vec3 n=vec3(fd*sqrt(max(1.-s*s,0.))+pd*s,0.);vec3 Pp=vec3(oo+d*tt,tt);
        vec3 l=lw-Pp;float q=dot(l,l);l*=inversesqrt(q);
        vec3 b=rail?vec3(.085,.085,.088):vec3(.05,.047,.044);
        if(!rail)b*=.75+.5*sin((uD+tt)*190.+s*3.)*(1.-smoothstep(.004,.02,px*tt*tt));
        vec3 rc=b*wc*(max(dot(n,l),0.)*.5+pow(max(dot(n,normalize(l+V)),0.),18.)*(rail?1.6:.5))/(.06+q)*.6*uL.w;
        vec3 l2=normalize(vec3(.27,.20,-.12)-Pp);
        rc+=b*lc*lampI*(max(dot(n,l2),0.)+(rail?1.4:.3)*pow(max(dot(n,normalize(l2+V)),0.),22.))/(.6+tt*tt*.6);
        col=mix(col,rc,m);
      }
    }
    if(lw.z>.06){vec2 q=lw.xy-oo;vec2 s=uv-q/lw.z;float ls=length(s)*lw.z;
      col+=wc*uL.w*(1.9*smoothstep(.050,.030,ls)+.030/(.02+ls*ls*3.2)*.16)*smoothstep(.06,.4,lw.z);}
  }
  // ---- cut pipes in the soil
  if(uD<B1+7.5){
    vec3 rd=normalize(vec3(d,1.));float tw=t/rd.z;
    for(int i=0;i<3;i++){
      float an=i==0?2.5:i==1?5.35:.55,zp=i==0?B1+1.5:i==1?B1+2.8:B1+4.3,rad=i==0?.085:i==1?.055:.115,ln=i==0?.42:i==1?.55:.36;
      vec3 bd=normalize(vec3(-cos(an),-sin(an),.10));
      vec4 h=cyl(vec3(oo,uD),rd,vec3(cos(an)*1.12,sin(an)*1.12,zp),bd,ln,rad);
      if(h.x>0.&&h.x<tw){
        vec3 Q=rd*h.x+vec3(oo,0.);vec3 n=h.yzw;
        vec3 ax=vec3(oo,uD)+rd*h.x-vec3(cos(an)*1.12,sin(an)*1.12,zp);float al=dot(ax,bd),rr=length(ax-bd*al)/rad;
        vec3 ns=gn(vec2(al*26.,atan(n.z,dot(n,vec3(-sin(an),cos(an),0)))*3.),512.);
        vec3 b=mix(vec3(.105,.052,.028),vec3(.085,.078,.072),smoothstep(-.25,.45,ns.x))*(.85+.5*ns.x);
        if(al>ln-.004){b=rr<.80?vec3(.003):vec3(.17,.135,.11);}
        else b*=1.-.35*smoothstep(.012,.0,abs(al-ln+.07));
        vec3 l=vec3(.27,.20,-.12)-Q;float q=dot(l,l);l*=inversesqrt(q);
        col=lc*lampI*b*(max(dot(n,l),0.)+.6*pow(max(dot(n,normalize(l-rd)),0.),24.))/(.55+q*.62)+b*cc*coreI*max(n.z,0.)*1.6;
        t=h.x*rd.z;
      }
    }
  }

  // ---- distance: darkness, then heat haze
  float hz=smoothstep(.60,.96,uP);
  float fog=1.-exp(-max(t-1.2,0.)*mix(.15,.085,hz));
  vec3 fc=mix(vec3(.0035,.003,.003),vec3(.60,.165,.022),hz*hz);
  col=mix(col,fc,fog);
  float cr=uCore,gw=r/max(cr,.004);
  col+=vec3(1.,.50,.18)*(.55/(1.+gw*gw*.55)+.10*(.2+hz)/(1.+gw*.55))*(1.-.55*hz);
  // film response, then the core disc in final colours
  col=max(col,0.)*.86;col=col*(2.51*col+.03)/(col*(2.43*col+.59)+.14);
  col=pow(clamp(col,0.,1.),vec3(1./2.2));
  float vg=1.-.20*smoothstep(.7,1.9,length((gl_FragCoord.xy*2.-uRes)/sq))*(1.-hz);col*=vg;
  float ed=clamp(r/mix(max(cr,.004),1.75,smoothstep(.97,1.,uP)),0.,1.);
  vec3 cd=mix(vec3(1.,.945,.812),mix(vec3(1.,.86,.58),vec3(1.,.702,.278),smoothstep(.955,1.,uP)),ed*ed*(3.-2.*ed));
  // last frames: the same gradient the space scene opens with
  cd=mix(cd,mix(vec3(1.,.945,.812),vec3(1.,.702,.278),smoothstep(.10,1.25,length((gl_FragCoord.xy/uRes*2.-1.)*.86))),smoothstep(.95,1.,uP));
  float big=smoothstep(.70,.90,uP)*(1.-smoothstep(.97,1.,uP));
  col=mix(col,vec3(1.,.86,.56),big*.80*exp(-max(r/max(cr,.004)-1.,0.)*3.2));
  if(big>.0){vec2 bq=sc/cr;vec3 bn=gn(bq*3.2+vec2(uT*.05,uT*.03)+40.,512.);vec3 bm=gn(bq*9.+bn.yz*.35+70.,512.);cd-=vec3(.03,.10,.17)*big*max(bn.x*.7+bm.x*.55,0.)*1.2;}
  float dm=smoothstep(cr*(1.03+.05*big)+px,cr*(.97-.07*big)-px,r);
  col=mix(col,cd,dm);
  col=mix(col,cd,smoothstep(.985,1.,uP));
  col+=(h1(gl_FragCoord.xy+vec2(floor(uT*24.)*7.,0.))-.5)*(1.6/255.+.012*(1.-hz)*(1.-dm));
  o=vec4(col,1.);
}`;
  }

  window.NLDeep = function (gl, opts) {
    opts = opts || {};
    function sh(type, src) {
      var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s;
    }
    var pr = gl.createProgram(), v = sh(gl.VERTEX_SHADER, VS), fr = sh(gl.FRAGMENT_SHADER, FS(!!opts.low));
    gl.attachShader(pr, v); gl.attachShader(pr, fr); gl.linkProgram(pr);
    var u = null, bad = false;
    function ready() {
      if (u || bad) return !bad;
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) {
        bad = true; console.error('NLDeep: ' + (gl.getShaderInfoLog(fr) || gl.getShaderInfoLog(v) || gl.getProgramInfoLog(pr)));
        return false;
      }
      gl.deleteShader(v); gl.deleteShader(fr);
      u = {}; ['uRes', 'uP', 'uT', 'uCx', 'uD', 'uCore', 'uCam', 'uL'].forEach(function (n) { u[n] = gl.getUniformLocation(pr, n); });
      return true;
    }
    var vao = gl.createVertexArray();
    function ss(a, b, x) { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
    function core(p) { // radius of the inner core on the screen
      var k = [[0, .0045], [.3, .008], [.58, .016], [.72, .028], [.88, .085], [.95, .30], [1, 2.9]];
      for (var i = 1; i < k.length; i++) if (p <= k[i][0]) {
        var q = (p - k[i - 1][0]) / (k[i][0] - k[i - 1][0]);
        return Math.exp(Math.log(k[i - 1][1]) * (1 - q) + Math.log(k[i][1]) * q);
      }
      return 2.9;
    }
    return {
      draw: function (p, time, w, h, cx) {
        p = Math.min(1, Math.max(0, p || 0)); time = (time || 0) % 3600;
        gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.SCISSOR_TEST); gl.disable(gl.STENCIL_TEST);
        gl.colorMask(true, true, true, true); gl.depthMask(true);
        gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        if (!ready()) return;
        gl.useProgram(pr); gl.bindVertexArray(vao);
        var roll = -0.10 + 0.24 * p + 0.012 * Math.sin(time * 0.21), am = 0.075 * (1 - ss(.9, 1, p));
        gl.uniform2f(u.uRes, w, h); gl.uniform1f(u.uP, p); gl.uniform1f(u.uT, time); gl.uniform1f(u.uCx, cx || 0);
        gl.uniform1f(u.uD, D(p)); gl.uniform1f(u.uCore, core(p));
        gl.uniform4f(u.uCam, am * Math.sin(time * .17 + p * 9), am * Math.cos(time * .13 + p * 7), Math.cos(roll), Math.sin(roll));
        gl.uniform4f(u.uL, 1.55 * ss(0.0, .10, p) * (1 - .6 * ss(.55, .8, p)) * (1 - ss(.78, .9, p)) + .035 * (1 - ss(.8, .9, p)), .05 + .16 * ss(.1, .5, p) + .9 * ss(.5, .85, p), .012, 1);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.bindVertexArray(null);
      }
    };
  };
})();
