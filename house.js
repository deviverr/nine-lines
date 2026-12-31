// The house, the yard and the nine flats. Plain WebGL2: every wall, chair and branch is one box of a single instanced draw.
window.NLHouse=function(gl,opts){
opts=opts||{};const low=!!opts.low;
const rgb=h=>[1,3,5].map(i=>Math.pow(parseInt(h.slice(i,i+2),16)/255,2.2));
let sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
const D=[];// 16 floats per box
// x y z = middle, w h d = full size, c = color, m = material, part: 0 yard 1 front 2 inside 3 side 4 roof 5 back, fl = floor, room 1..4
const B=(x,y,z,w,h,d,c,m=0,part=0,fl=0,room=0,rz=0,ry=0,seed)=>{const q=typeof c==='string'?rgb(c):c;D.push(x,y,z,rz,w/2,h/2,d/2,ry,q[0],q[1],q[2],m,part,fl,seed===undefined?rnd():seed,room)};
const H=3,Y=f=>1+(f-1)*H,W=8.4,ZF=5.5,ZB=-5.5;
// ---------------------------------------------------------------- the frame and the front
const BAY=[[-8.2,-3,1],[-3,-.4,2],[-.4,2.6,3],[2.6,8.2,4]];
const CON='#cdbfac',CON2='#bfae98',TEAL='#1d6a70',ORA='#c4521c';
for(let f=1;f<=9;f++){const y=Y(f);
 B(0,y-.1,0,2*W,.2,11,'#a89a88',1,2,f);                                   // slab
 B(-W+.1,y+1.4,0,.24,2.8,11,f%2?CON:CON2,1,3,f);B(W-.1,y+1.4,0,.24,2.8,11,f%2?CON:CON2,1,3,f); // gable walls
 B(0,y+1.4,ZB+.1,2*W-.3,2.8,.22,CON2,1,5,f);
 for(const x of[-3,-.4,2.6])B(x,y+1.35,.1,.14,2.7,10.6,'#b9a78f',6,2,f,0);
 for(const[a,b,r]of BAY){const w=b-a,x=(a+b)/2,stair=r===2,ww=stair?1.3:r===3?1.5:r===4?2.1:2.3,wh=stair?1.1:1.5,wy=y+(stair?1.9:1.65),wx=r===4?x-1.1:x,c=(f*3+r)%5?CON:CON2,z=ZF-.1;
  const L=(wx-ww/2)-a,R=b-(wx+ww/2),bot=wy-wh/2-(y-.1),top=y+2.9-(wy+wh/2);
  B(a+L/2,y+1.4,z,L-.04,2.98,.26,c,1,1,f);B(b-R/2,y+1.4,z,R-.04,2.98,.26,c,1,1,f);
  B(wx,y-.1+bot/2,z,ww,bot,.26,c,1,1,f);B(wx,y+2.9-top/2,z,ww,top,.26,c,1,1,f);
  B(wx,wy,z-.02,ww,wh,.05,'#ffffff',2,1,f,r);                              // glass
  const fr=['#efe9dd','#efe9dd','#8a5a34','#e2dccf'][(f+r)%4];
  for(const e of[-1,1])B(wx+e*(ww/2-.04),wy,z+.05,.09,wh,.1,fr,0,1,f),B(wx,wy+e*(wh/2-.04),z+.05,ww,.09,.1,fr,0,1,f);
  B(wx+(stair?0:ww*.14),wy,z+.05,.08,wh,.09,fr,0,1,f);
  B(wx,wy-wh/2-.06,z+.24,ww+.2,.05,.34,'#d9d3c8',7,1,f);
  if(stair){for(let i=0;i<7;i++)B(x-1.05,y+.2+i*.42,z+.16,.3,.36,.05,[TEAL,ORA,'#d8c8ac','#d29a3a'][(i*3+f)%4],0,1,f),B(x+1.05,y+.2+i*.42,z+.16,.3,.36,.05,[ORA,'#d8c8ac',TEAL,'#d29a3a'][(i*2+f)%4],0,1,f)}
  if(r===4){const bx=x+1.3,bw=2.7,bz=ZF+.62;                              // balcony with its own rail, door and glazing
   B(bx,y+1.15,z+.04,.86,2.2,.08,fr,0,1,f);B(bx,y+1.5,z+.09,.6,1.2,.03,'#ffffff',2,1,f,r);
   B(bx,y-.02,bz,bw+.1,.16,1.3,'#a99b88',7,1,f);
   const rc=[TEAL,'#4d7f9e','#b8a68c','#b9705f','#4f7f62','#c0913a','#3f8c89','#7c4f2e','#9fa7a6'][f-1];
   B(bx,y+.56,bz+.62,bw,.92,.06,rc,8,1,f);B(bx-bw/2,y+.56,bz,.06,.92,1.24,rc,8,1,f);B(bx+bw/2,y+.56,bz,.06,.92,1.24,rc,8,1,f);
   B(bx,y+1.05,bz+.62,bw+.06,.06,.1,'#e8e2d6',7,1,f);
   if([1,2,5,7,9].includes(f)){for(let i=0;i<=4;i++)B(bx-bw/2+i*bw/4,y+1.9,bz+.62,.06,1.66,.06,fr,0,1,f);B(bx,y+1.9,bz+.6,bw,1.6,.02,'#ffffff',2,1,f,5);B(bx,y+2.76,bz,bw+.2,.08,1.4,'#8f959a',7,1,f)}
   else{B(bx-.7,y+.5,bz-.1,.5,.7,.4,'#7c4f2e',7,1,f);B(bx+.8,y+.35,bz,.5,.5,.5,'#8f3a2a',7,1,f)}
  }
  if((f*5+r)%7===1&&!stair)B(wx+ww/2+.45,wy-.3,z+.36,.72,.52,.32,'#d8d8d4',7,1,f);      // air conditioner
  if((f*3+r)%8===2&&!stair)B(wx-ww/2-.35,wy+.5,z+.4,.6,.6,.07,'#d5d5d2',0,1,f,0,.7,.5);  // dish
 }
 // -------------------------------------------------------------- the flats. Room 4 is the one we look into
 const T=2,A=(x,yy,z,w,h,d,c,m=0,rz=0,ry=0,rm=4)=>B(x,y+yy+h/2,z,w,h,d,c,m,T,f,rm,rz,ry);
 const wall=['#c9b48c','#8ea79a','#b98f7a','#b7a9c0','#93a7b8','#c2a06a','#a9b58c','#a58f7c','#8f9db5'][f-1];
 B(5.4,y+1.4,-.35,5.5,2.8,.1,wall,6,T,f,4);B(5.4,y+.015,2.4,5.5,.03,5.4,'#9a6b42',9,T,f,4);
 B(2.72,y+1.4,2.4,.06,2.8,5.4,wall,6,T,f,4);B(8.1,y+1.4,2.4,.06,2.8,5.4,wall,6,T,f,4);
 B(5.4,y+.1,-.28,5.4,.2,.05,'#e6dccb',0,T,f,4);
 A(5.4,2.2,2.3,.03,.5,.03,'#2b2b2b');A(5.4,1.98,2.3,.5,.24,.5,'#ffd79a',3);
 const chair=(x,z,c,ry=0)=>{const s=Math.sin(ry),k=Math.cos(ry);A(x,.42,z,.46,.06,.46,c,0,0,ry);A(x-s*.2,.45,z-k*.2,.46,.55,.05,c,0,0,ry);for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])A(x+a*.18,0,z+b*.18,.05,.42,.05,c)};
 const table=(x,z,w,d,c,h=.74)=>{A(x,h-.05,z,w,.05,d,c);for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])A(x+a*(w/2-.06),0,z+b*(d/2-.06),.06,h-.05,.06,c)};
 const shelf=(x,z,w,h,c,n)=>{A(x,0,z,w,h,.34,c);for(let i=0;i<n;i++){const yy=.12+i*(h-.1)/n;A(x,yy,z+.05,w-.1,(h-.1)/n-.08,.3,'#2a211a');let k=x-w/2+.09;while(k<x+w/2-.1){const q=.04+rnd()*.05;if(rnd()>.12)A(k+q/2,yy,z+.12,q,(h/n-.2)*(.7+rnd()*.3),.2,['#8f3a2a','#2f5d73','#c9b48c','#3f6b4d','#d6a23c','#ddd5c4','#5b4030'][rnd()*7|0]);k+=q+.008}}};
 const lamp=(x,z)=>{A(x,0,z,.28,.03,.28,'#3a3a3a');A(x,.03,z,.03,1.35,.03,'#3a3a3a');A(x,1.32,z,.36,.3,.36,'#ffc987',3)};
 const rug=(x,z,w,d,c,c2)=>{A(x,.03,z,w,.02,d,c);A(x,.045,z,w-.3,.012,d-.3,c2);A(x,.05,z,w-.7,.012,d-.7,c)};
 const pic=(x,yy,w,h,c,c2)=>{A(x,yy,-.27,w,h,.05,'#6b4a2e');A(x,yy+.05,-.24,w-.1,h-.1,.04,c);A(x,yy+.05,-.23,w-.1,(h-.1)*.4,.05,c2)};
 const sofa=(x,z,w,c)=>{A(x,.1,z,w,.34,.85,c);A(x,.4,z-.34,w,.46,.2,c);A(x-w/2,.1,z,.18,.55,.85,c);A(x+w/2,.1,z,.18,.55,.85,c);A(x-w*.22,.44,z+.02,w*.4,.1,.6,'#e0d3bd');A(x+w*.22,.44,z+.02,w*.4,.1,.6,'#e0d3bd')};
 const plant=(x,z)=>{A(x,0,z,.34,.32,.34,'#a5512e');for(let i=0;i<9;i++)A(x+(rnd()-.5)*.5,.3+rnd()*.5,z+(rnd()-.5)*.4,.09,.5,.03,'#3d6b41',0,(rnd()-.5)*1.4,rnd()*3)};
 const books=(x,yy,z,n)=>{for(let i=0;i<n;i++)A(x+(rnd()-.5)*.06,yy+i*.05,z,.3,.045,.22,['#8f3a2a','#2f5d73','#ddd5c4','#d6a23c'][i%4],0,0,(rnd()-.5)*.5)};
 const door=(x)=>{A(x,0,-.28,.98,2.12,.08,'#e6dccb');A(x,0,-.24,.84,2.04,.06,'#b98a58');A(x+.3,1,-.2,.04,.14,.05,'#d8d8d4')};
 const paper=(x,yy,z,n)=>{for(let i=0;i<n;i++)A(x+(rnd()-.5)*.6,yy+i*.004,z+(rnd()-.5)*.35,.21,.004,.3,'#f6f1e6',0,0,rnd()*1.4)};
 const fir=(x,z)=>{A(x,0,z,.4,.3,.4,'#8f3a2a');for(let i=0;i<8;i++){const w=1.15-i*.13;A(x,.35+i*.2,z,w,.2,w,i%2?'#234f33':'#2c5f3c',0,0,i*.7)}for(let i=0;i<26;i++){const t=rnd(),a=rnd()*6.28,r=.62*(1-t)+.05;A(x+Math.cos(a)*r,.4+t*1.55,z+Math.sin(a)*r,.05,.05,.05,['#ff5a3c','#ffd27a','#8fd0ff','#ffe9c0'][i%4],3)}A(x,2,z,.14,.14,.14,'#ffe08a',3,.78)};
 // the kitchen, the stairs and the left room are on every floor, a little different
 {const K=(x,yy,z,w,h,d,c,m=0)=>A(x,yy,z,w,h,d,c,m,0,0,3);B(1.1,y+1.35,.4,2.9,2.7,.1,['#cfc3a5','#9fb3ab','#c4a58f'][f%3],6,T,f,3);B(1.1,y+.015,2.8,2.9,.03,4.8,'#b7a893',9,T,f,3);
  K(.2,0,.8,.9,.88,.6,'#d9cdb8');K(1.1,0,.8,.8,.88,.6,'#e8e8e4');K(1.1,.88,.8,.76,.03,.56,'#333');K(2.05,0,.8,.7,1.75,.62,['#e9e6df','#b8c4c4','#c9a07a'][f%3]);K(.2,1.5,.62,.9,.65,.3,'#d9cdb8');K(1.1,1.55,.62,.7,.4,.35,'#b9b9b5');K(1,.7,3.3,1.1,.05,.75,'#9a6b42');K(.6,0,3.3,.06,.7,.06,'#6b4a2e');K(1.4,0,3.3,.06,.7,.06,'#6b4a2e');K(1.1,2.05,3,.4,.2,.4,'#fff0cf',3);K(1,.75,3.3,.16,.2,.16,'#8f3a2a')}
 {const S=(x,yy,z,w,h,d,c,m=0)=>A(x,yy,z,w,h,d,c,m,0,0,2);for(let i=0;i<9;i++)S(-2.35,i*.16,4.6-i*.3,1.05,.16,.3,'#a59a8c'),S(-1.05,1.5+i*.16,2.2+i*.3,1.05,.16,.3,'#a59a8c');S(-1.7,1.42,1.6,2.4,.14,1,'#a59a8c');
  S(-1.7,0,-.6,2.3,2.7,.1,'#7f8f86',6);S(-1.7,0,-.5,1.5,2.2,.08,'#5b6468');S(-2.05,0,-.45,.72,2.1,.05,f===6?'#ffe6b0':'#8f999b',f===6?3:0);S(-1.33,0,-.45,.72,2.1,.05,f===6?'#ffe6b0':'#8f999b',f===6?3:0)}
 {const Q=(x,yy,z,w,h,d,c,m=0,ry=0)=>A(x,yy,z,w,h,d,c,m,0,ry,1),wc=['#b48a78','#a3ad8a','#8fa3b1','#c2a878'][f%4];B(-5.6,y+1.35,-.2,5.1,2.7,.1,wc,6,T,f,1);B(-5.6,y+.015,2.5,5.1,.03,5.2,'#8a5f3c',9,T,f,1);
  Q(-5.6,2,2.4,.44,.2,.44,'#ffdca4',3);Q(-7.2,0,.3,1.5,2.15,.6,'#7c4f2e');Q(-7.2,.1,.62,.7,1.95,.04,'#8f5f3a');Q(-5.1,0,.35,2.2,.5,.55,'#6b4a2e');Q(-5.1,.5,.3,1.2,.72,.08,f%2?'#1b2a33':'#aebfd0',f%2?0:3);Q(-5.4,.12,3.2,2,.36,.9,['#8f3a2a','#3f6b5d','#5b6a86'][f%3]);Q(-5.4,.4,3.6,2,.45,.2,['#8f3a2a','#3f6b5d','#5b6a86'][f%3]);Q(-5.4,.02,1.7,2.4,.03,1.5,'#9c3b2e');Q(-3.5,0,.5,.6,1.9,.5,'#a8733f')}
 // one flat for each line
 if(f===9){A(4.1,.1,1.5,1.5,.34,2.1,'#7c4f2e');A(4.1,.42,1.5,1.42,.16,2,'#e4dccd');A(4.1,.5,1.9,1.46,.14,1.3,'#4d6f8f');A(4.1,.58,.75,.9,.14,.45,'#f4efe4');A(4.1,.1,.42,1.5,1,.1,'#7c4f2e');table(6.6,.4,1.5,.65,'#8a5a34');A(6.6,.74,.35,.8,.5,.05,'#cfe3ee',3);chair(6.6,1.15,'#5b4030',3.14);A(7.35,.74,.4,.1,.36,.1,'#3a3a3a');A(7.25,1.06,.45,.3,.14,.22,'#ffc987',3);A(5.2,0,.2,.45,.5,.4,'#7c4f2e');A(5.2,.5,.2,.18,.14,.05,'#ff7a5a',3);rug(5.8,2.8,2.2,1.4,'#8f3a2a','#d6a23c');pic(4.1,1.5,1.2,.75,'#7fa3b8','#3f6b4d');plant(7.7,3.6)}
 if(f===8){door(5.4);A(3.6,1.55,-.26,1.3,.12,.08,'#7c4f2e');for(let i=0;i<7;i++){A(3.1+i*.17,1.2+(i%3)*.07,-.18,.05,.34-(i%3)*.07,.03,['#d6a23c','#b9b9b5','#c4521c'][i%3]);A(3.1+i*.17,1.18+(i%3)*.05,-.18,.09,.09,.03,['#d6a23c','#b9b9b5','#c4521c'][i%3])}A(7.1,0,.1,1.2,1.9,.55,'#6b4a2e');A(7.1,.1,.4,.03,1.7,.03,'#e6dccb');A(3.6,0,.2,1.1,.45,.4,'#8a5a34');A(3.4,.45,.2,.3,.12,.12,'#2f5d73');A(3.8,.45,.2,.3,.12,.12,'#8f3a2a');A(7.7,.02,2.6,.3,1.1,.3,'#c4521c',0,.1);rug(5.4,1.3,1.4,1.9,'#2f5d73','#ddd5c4');A(4.4,1.3,-.25,.5,.7,.05,'#dfe7ea');A(6.2,.9,-.22,.1,.16,.06,'#efe9dd');plant(3.2,3.4)}
 if(f===7){table(4.2,1.5,1.5,.9,'#a8733f');chair(3.4,1.5,'#c9b48c',1.57);chair(5,1.5,'#c9b48c',-1.57);A(4.2,.74,1.5,.3,.12,.3,'#e8e8e4');A(4.05,.84,1.45,.12,.1,.12,'#e07a24');A(4.25,.84,1.55,.12,.1,.12,'#e8892f');A(6.3,1.25,-.26,1,1.15,.05,'#f4efe4');for(let i=0;i<6;i++){A(5.95,1.35+i*.16,-.22,.1,.1,.03,i<4?'#1d6a70':'#c4521c');A(6.35,1.37+i*.16,-.22,.5-.06*(i%3),.04,.03,'#4a4a4a')}A(6.7,2.1,2,2.6,.015,.015,'#ddd');[['#4d6f8f',.4],['#ddd5c4',.55],['#8f3a2a',.35],['#d6a23c',.4],['#e8e8e4',.3]].forEach(([c,w],i)=>A(5.75+i*.5,1.3+(i%2)*.15,2,w,.8-(i%2)*.15,.03,c));A(7.6,0,.3,.7,.85,.6,'#e8e8e4');A(7.6,.3,.62,.42,.42,.03,'#5b7a8a');A(6.4,0,.35,.8,.5,.55,'#7c4f2e')}
 if(f===6){for(let i=0;i<3;i++)chair(3.7+i*.85,3,['#8f3a2a','#1d6a70','#c0913a'][i],3.14);A(5.9,0,.6,2.4,.12,1.2,'#6b4a2e');A(6.2,.12,.6,.06,1.35,.06,'#7c4f2e');A(5.8,.12,.6,.06,1.35,.06,'#7c4f2e');A(6,.75,.68,.95,.75,.05,'#f6f1e6');A(6,.85,.72,.7,.08,.03,'#c4521c');A(6,1.05,.72,.6,.05,.03,'#444');A(6,1.17,.72,.65,.05,.03,'#444');lamp(7.4,.8);shelf(3.5,.05,1.2,2,'#7c4f2e',5);A(3.6,.5,3,.2,.02,.28,'#f6f1e6');A(4.5,.5,3,.2,.02,.28,'#f6f1e6');A(5.3,.5,3,.2,.02,.28,'#f6f1e6')}
 if(f===5){table(5.6,.6,2,.8,'#8a5a34');paper(5.5,.75,.6,14);A(6.4,.74,.45,.06,.55,.06,'#3a3a3a');A(6.2,1.25,.55,.5,.07,.1,'#3a3a3a',0,.25);A(6,1.14,.55,.26,.1,.2,'#ffe3ae',3);chair(5.4,1.35,'#8f3a2a',3.14);A(3.6,.3,.0,1,1.75,.08,'#6b4a2e');A(3.6,.38,.06,.86,1.58,.03,'#a9bcc4');shelf(7.4,.05,1.1,2.2,'#6b4a2e',6);A(4.9,.76,.5,.28,.02,.28,'#b9d3dd',3);rug(5.4,2.6,2.6,1.4,'#3f6b4d','#c9b48c');books(3.4,0,1.6,7)}
 if(f===4){A(5.6,0,1,.05,1.9,.05,'#8a5a34',0,.16);A(6.4,0,1,.05,1.9,.05,'#8a5a34',0,-.16);A(6,.7,1.05,1.3,.05,.12,'#8a5a34');A(6,.76,1.08,1.2,.95,.05,'#f6f1e6');A(6,.8,1.12,1.1,.3,.03,'#e9e4da');A(5.8,.95,1.13,.4,.62,.03,'#cdbfac');for(let i=0;i<6;i++)A(5.7+i%2*.2,1.02+(i>>1)*.18,1.15,.08,.09,.02,'#ffcf87',3);A(6,1.45,1.11,1.1,.2,.03,'#54627a');pic(3.7,1.25,1.1,.8,'#d29a3a','#8f3a2a');pic(4.9,1.45,.7,.6,'#7fa3b8','#e8e8e4');pic(7.4,1.3,.8,1,'#8f9db5','#3f6b4d');table(3.8,1.6,1.1,.6,'#a8733f');for(let i=0;i<6;i++)A(3.45+i*.14,.74,1.6,.08,.14,.08,['#c4521c','#1d6a70','#d6a23c','#8f3a2a','#4d6f8f','#e8e8e4'][i]);A(3.4,0,3,.7,.45,.7,'#7c4f2e');lamp(7.6,.7);plant(4.9,.2)}
 if(f===3){A(6.9,0,.4,1,1.5,.8,'#4b5a55');A(6.9,.2,.82,.8,1.1,.04,'#5f706a');A(6.9,.65,.86,.2,.2,.05,'#b9b9b5',0,.4);table(4.2,1.2,1.4,.8,'#8a5a34');A(4.2,.74,1.2,.55,.4,.5,'#b98a58');for(const e of[-1,1]){A(4.2,.86+e*.02,1.47,1.9,.07,.01,'#ffd23f',0,e*.1)}for(const x of[3.3,5.4]){A(x,0,2.7,.06,1,.06,'#b9b9b5');A(x,0,2.7,.34,.04,.34,'#5b5b5b')}A(4.35,.82,2.7,2.1,.1,.02,'#c8322b');shelf(3.4,.05,1.1,1.8,'#6b4a2e',4);pic(5.4,1.4,.8,.6,'#c4521c','#f6f1e6');A(5.6,0,.2,.6,.6,.45,'#a8733f');A(5.6,.6,.2,.5,.5,.4,'#b98a58')}
 if(f===2){sofa(3.9,1.4,1.7,'#3f6b5d');sofa(6.9,1.4,1.7,'#8f3a2a');table(5.4,1.6,.8,.7,'#7c4f2e',.5);A(5.25,.5,1.6,.12,.12,.12,'#e8e8e4');A(5.6,.5,1.65,.12,.12,.12,'#e8e8e4');A(5.4,.5,1.45,.2,.2,.14,'#d6a23c');rug(5.4,2.2,3.6,2,'#9c3b2e','#c9b48c');pic(5.4,1.35,1.5,.85,'#54627a','#d29a3a');lamp(7.7,.2);shelf(3.5,.02,1.2,1.9,'#6b4a2e',5);fir(7.4,3.3)}
 if(f===1){A(6.7,0,1,.04,1.3,.04,'#3a3a3a',0,.25);A(6.2,0,1,.04,1.3,.04,'#3a3a3a',0,-.25);A(6.45,0,1.2,.04,1.25,.04,'#3a3a3a');A(6.45,1.15,1.1,.2,.2,1.1,'#d6d2c8');A(6.45,1.12,1.7,.26,.26,.16,'#2f5d73');shelf(3.7,.02,1.5,2.3,'#7c4f2e',6);table(5.1,.35,1.1,.6,'#8a5a34');A(5.1,.74,.3,.5,.36,.05,'#cfe3ee',3);paper(5,.75,.5,5);chair(5.1,1.05,'#5b4030',3.14);A(7.7,0,.3,.7,1.1,.5,'#8a5a34');books(7.7,1.1,.3,8);rug(5.4,2.7,2.4,1.5,'#2f5d73','#ddd5c4');A(4.1,0,2.4,.5,.4,.5,'#a8733f');pic(5.9,1.5,.9,.65,'#d8c8ac','#7fa3b8')}
}
// ---------------------------------------------------------------- roof with the sign
const RY=28;B(0,RY-.05,0,2*W+.3,.3,11.3,'#a99b88',7,4,9);for(const z of[ZF+.05,ZB])B(0,RY+.45,z,2*W+.3,.7,.2,CON2,7,4,9);for(const x of[-W,W])B(x,RY+.45,0,.2,.7,11.2,CON2,7,4,9);
B(-3.4,RY+1.5,-1.6,3.6,2.7,3.4,CON,1,4,9);B(-3.4,RY+2.95,-1.6,3.9,.2,3.7,'#a99b88',7,4,9);B(4.6,RY+.9,-2.5,1,1.6,1,CON2,7,4,9);B(6.6,RY+.8,-1,.8,1.4,.8,CON2,7,4,9);
for(const[x,z,h]of[[-5.8,-1,4.2],[6.8,-3.4,3.4],[2.2,-3.6,3.8]]){B(x,RY+h/2,z,.06,h,.06,'#3a3a3a',0,4,9);for(let i=0;i<4;i++)B(x,RY+h-.25-i*.3,z,1.1-i*.18,.03,.03,'#3a3a3a',0,4,9)}
{const G={N:[1.5,[[0,0,1],[1,0,1],[2]]],I:[.36,[[0,0,1]]],E:[1.35,[[0,0,1],[3,0],[3,.5],[3,1]]],L:[1.3,[[0,0,1],[3,0]]],S:[1.35,[[3,0],[3,.5],[3,1],[0,.5,1],[1,0,.5]]],' ':[1.05,[]]},txt='NINE LINES',gap=.52,hh=3.1,st=.36;
 let tot=-gap;for(const c of txt)tot+=G[c][0]+gap;const k=17.4/tot;let x=-17.4/2;const y0=RY+1.75,z=ZF-.9;
 const tube=(cx,cy,w,h,rz)=>{B(cx,cy,z,w*k,h,.34,'#7c1a10',0,4,9,0,rz);B(cx,cy,z+.2,Math.max(w*k-.2,.1),h-.2,.08,'#ff4a2e',10,4,9,0,rz)};
 let ix=0;for(const c of txt){const[w,s]=G[c];for(const q of s){if(q[0]===0||q[0]===1){const X=x+(q[0]?w-st/2:st/2)*k,a=q[1]*hh,b=q[2]*hh;tube(X,y0+(a+b)/2,st,b-a,0)}else if(q[0]===3)tube(x+w*k/2,y0+st/2+q[1]*(hh-st),w,st,0);else{const dx=(w-st)*k,l=Math.hypot(dx,hh);tube(x+w*k/2,y0+hh/2,st*.95,l-.12,Math.atan2(dx,hh))}}x+=(w+gap)*k;ix++}
 for(let i=0;i<=12;i++){const X=-8.3+i*16.6/12;B(X,RY+1.6,z-.35,.08,3,.08,'#4a4038',0,4,9);B(X,RY+1.1,z-1.1,.06,2.4,.06,'#4a4038',0,4,9,0,0,0)}
 for(const yy of[RY+1.45,RY+3.1,RY+4.9])B(0,yy,z-.3,17.4,.07,.07,'#4a4038',0,4,9)}
// ---------------------------------------------------------------- entrance and plinth
B(0,.45,0,2*W+.2,.95,11.2,'#8d8272',1,2,0);
B(-1.7,2.05,ZF+.12,2,2.3,.1,'#6b5a48',0,1,1);B(-1.7,1.95,ZF+.2,1.3,2.05,.08,'#7a3420',0,1,1);B(-1.7,3.5,ZF+1.1,2.9,.18,2.1,'#a99b88',7,1,1);B(-3,1.7,ZF+2,.1,3.4,.1,'#6b6b68',0,1,1);B(-.4,1.7,ZF+2,.1,3.4,.1,'#6b6b68',0,1,1);B(-1.7,3.3,ZF+.6,.3,.14,.3,'#fff0cf',3,1,1);
B(-1.7,.7,ZF+1.1,3,.2,2.1,'#9d917f',7,0);for(let i=0;i<3;i++)B(-1.7,.16+i*.2,ZF+2.9-i*.3,3,.22,.34,'#9d917f',7,0);
B(-.35,2.5,ZF+.1,.5,.32,.05,'#14509c',11,1,1);
// ---------------------------------------------------------------- yard
B(0,-.5,0,600,1,600,'#cfcbd0',4);
const lampPost=(x,z,s=1)=>{B(x,3.1,z,.13,6.2,.13,'#54504a');B(x+s*.6,6.2,z,1.3,.09,.09,'#54504a');B(x+s*1.2,6.12,z,.62,.14,.3,'#ffca82',3)};
const LAMPS=[[-13,10.5,1],[13.5,11.5,-1],[-22,-6,1],[24,-4,-1]];LAMPS.forEach(l=>lampPost(...l));
const bench=(x,z,ry=0)=>{B(x,.5,z,1.8,.1,.5,'#7a5534',7,0,0,0,0,ry);B(x,.85,z-.22,1.8,.35,.06,'#7a5534',7,0,0,0,0,ry);B(x,.25,z,1.5,.4,.3,'#8d8272',0,0,0,0,0,ry)};bench(-5.6,8.6);bench(2.2,8.6);
const car=(x,z,c,ry)=>{const s=Math.sin(ry),k=Math.cos(ry),b=(a,y,d,w,h,l,cc,m=0)=>B(x+a*k+d*s,y,z-a*s+d*k,w,h,l,cc,m,0,0,0,0,ry);b(0,.62,0,4.1,.62,1.7,c,7);b(-.15,1.15,0,2.2,.55,1.5,'#1d262b',7);b(-.15,1.46,0,2.1,.16,1.45,'#d9d5da',4);b(1.4,.98,0,1.1,.12,1.6,'#d9d5da',4);for(const[a,d]of[[-1.3,.8],[1.3,.8],[-1.3,-.8],[1.3,-.8]])b(a,.32,d,.66,.62,.2,'#15151a')};
car(11.5,8.2,'#7a2a20',.05);car(16.6,7.6,'#46606e',-.06);car(-14.5,14.6,'#b5ad98',.4);car(-18.6,7,'#2f4a42',.1);
const tree=(x,z,s)=>{const br=(px,py,pz,len,th,tilt,az,n)=>{const c=Math.cos(az),sn=Math.sin(az),st=Math.sin(tilt),ct=Math.cos(tilt),dx=-c*st,dy=ct,dz=sn*st;B(px+dx*len/2,py+dy*len/2,pz+dz*len/2,th,len*1.04,th,'#5a4c42',7,0,0,0,tilt,az);if(n){const m=n>2?3:2+(rnd()>.6?1:0);for(let i=0;i<m;i++)br(px+dx*len*(.72+rnd()*.28),py+dy*len*(.72+rnd()*.28),pz+dz*len*(.72+rnd()*.28),len*(.6+rnd()*.18),th*.62,tilt*.6+(.35+rnd()*.35)*(rnd()>.3?1:-1),az+rnd()*6.28,n-1)}};br(x,0,z,3*s,.26*s,(rnd()-.5)*.1,rnd()*6,low?3:4)};
for(const t of[[-11.5,7.4,1.05],[-17.5,12.5,1.25],[11.2,13.6,1.1],[19.5,12,1.3],[-25,4,1.2],[27,8,1.15],[-8.6,15.5,.85],[31,-9,1.4],[-31,-12,1.4]])tree(...t);
// playground: swing, slide, climbing frame
{const p='#b5432a',q='#2f7f86';B(-21,1.5,16,.1,3,.1,p);B(-17.6,1.5,16,.1,3,.1,p);B(-19.3,3,16,3.5,.1,.1,q);for(const x of[-20.2,-18.4]){B(x-.2,1.9,16,.03,2.2,.03,'#888');B(x+.2,1.9,16,.03,2.2,.03,'#888');B(x,.8,16,.5,.06,.25,'#7a5534',7)}
 for(let i=0;i<4;i++)for(let j=0;j<2;j++)B(19+i*.9,1.1,17+j*1.4,.07,2.2,.07,[p,q][i%2]);for(let i=0;i<3;i++)B(20.35,.6+i*.75,17,2.8,.06,.06,q),B(20.35,.6+i*.75,18.4,2.8,.06,.06,p)}
for(let i=0;i<9;i++)B(-34+i*3.3,1.15,-17,3.1,2.3,5.5,['#6d5f55','#7a4a35','#5f6a66'][i%3],7);// garages
B(28,1.5,14,3.4,2.8,2.6,'#2f6a86',7);B(28,1.7,15.32,2.4,1.2,.05,'#ffe0a6',3);B(28,3,14.6,3.9,.18,3.4,'#c4521c',7);// kiosk
for(const[x,z,w,h,d]of[[-46,-34,30,28,12],[-12,-58,44,28,12],[34,-46,26,28,12],[58,-20,13,42,14],[-68,-8,13,42,14],[74,-52,40,28,12],[-90,-52,44,28,12],[8,-96,60,46,14],[-52,-98,16,52,16],[62,-104,18,58,16],[104,-14,13,28,40],[-108,8,13,28,46]])B(x,h/2,z,w,h,d,rnd()>.5?'#a99a88':'#988b7e',5);
// the open hatch in the yard: this is where we go down
{const hx=2.6,hz=13;B(hx,.012,hz,1.9,.03,1.9,[0,0,0],12);for(const e of[-1,1])B(hx+e*1.1,.1,hz,.32,.34,2.5,'#9d917f',0),B(hx,.1,hz+e*1.1,2.5,.34,.32,'#9d917f',0);for(const e of[-1,1])B(hx+e*.36,.42,hz-.98,.06,.95,.06,'#8d8d88');B(hx,.86,hz-.98,.78,.06,.06,'#8d8d88');B(hx+2.5,.12,hz+.35,2,.12,2,'#6f5a48',7,0,0,0,.05,.3);for(const[a,b]of[[-1.7,-1.5],[1.6,-1.7]]){B(hx+a,.45,hz+b,.09,.9,.09,'#c4521c');B(hx+a,.93,hz+b,.16,.1,.16,'#ffb45a',3)}}
const N=D.length/16;
// ---------------------------------------------------------------- shaders
const V=`#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 iC;layout(location=3)in vec4 iS;layout(location=4)in vec4 iK;layout(location=5)in vec4 iM;
uniform mat4 uVP;uniform vec4 uOpen;out vec3 vW,vN,vO,vL;flat out vec4 vK,vM;flat out vec3 vS;
void main(){vec3 p=aP*iS.xyz,n=aN;vL=aP;vS=iS.xyz;float c=cos(iC.w),s=sin(iC.w);mat2 a=mat2(c,s,-s,c);p.xy=a*p.xy;n.xy=a*n.xy;c=cos(iS.w);s=sin(iS.w);a=mat2(c,-s,s,c);p.xz=a*p.xz;n.xz=a*n.xz;p+=iC.xyz;vO=p;
float t=iM.x,f=iM.y;if(t>.5){float k=clamp(uOpen.x*1.7-(9.-f)*.08,0.,1.);k=k*k*(3.-2.*k);p.y+=max(f-1.,0.)*uOpen.y;if(t<1.5)p.z+=k*7.+uOpen.w*26.;else if(t>2.5&&t<3.5)p.x+=sign(iC.x)*k*3.6;else if(t>3.5&&t<4.5)p.y+=k*2.6;else if(t>4.5)p.z-=k*3.;}
vW=p;vN=n;vK=iK;vM=iM;gl_Position=uVP*vec4(p,1.);}`;
const F=`#version 300 es
precision highp float;precision highp sampler2DShadow;in vec3 vW,vN,vO,vL;flat in vec4 vK,vM;flat in vec3 vS;out vec4 o;
uniform vec3 uEye,uFog;uniform vec4 uOpen;uniform mat4 uLVP;uniform sampler2DShadow uSh;uniform float uTime,uSign,uFogK,uLit[10];uniform vec3 uLamp[4];
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
const vec3 WARM=vec3(1.,.62,.28);
float lit(float f,float r){int i=int(f+.5);float a=uLit[i];if(r>3.5)return a;float h=h1(vec2(f*3.1+.7,r*1.7+.3));return a*step(.3,h)+(1.-a)*step(.86,h)*.8;}
void main(){vec3 N=normalize(vN),V=vW-uEye;float dist=length(V);V/=dist;float m=vK.w,part=vM.x,fl=vM.y,seed=vM.z,room=vM.w;vec3 al=vK.rgb;vec3 e=vec3(0);
if(part>.5&&part<1.5&&uOpen.w>0.){if(h1(floor(gl_FragCoord.xy*.5)+seed)<uOpen.w*1.05)discard;}
vec2 q=abs(N.y)>.5?vW.xz:abs(N.x)>.5?vO.zy:vO.xy;
if(m<.5){al*=.9+.2*vn(q*3.);}
else if(m<1.5){float n=vn(q*.6+seed*9.)*.6+vn(q*7.)*.4;al*=.78+.4*n;al*=.93+.12*h1(floor(q*22.));vec2 b=vS.xy*(1.-abs(vL.xy));if(abs(N.x)>.5)b=vS.zy*(1.-abs(vL.zy));if(abs(N.y)<.5){float s=min(b.x,b.y);al*=mix(.42,1.,smoothstep(.015,.07,s));al*=mix(.8,1.,smoothstep(0.,.5,b.y+vn(q*vec2(9.,.7))*.4));}}
else if(m>3.5&&m<4.5){float n=vn(vW.xz*.35)*.6+vn(vW.xz*2.3)*.3;al*=.82+.25*n;float path=smoothstep(1.3,.9,abs(vW.x+1.7+sin(vW.z*.2)*.5))*step(5.5,vW.z)+smoothstep(2.2,1.7,abs(vW.z-9.8-sin(vW.x*.12)*.4))*step(.5,1.);if(N.y>.5&&vS.x>100.){al=mix(al,vec3(.16,.15,.16)*(.7+.6*vn(vW.xz*4.)),clamp(path,0.,1.)*.62);}}
else if(m>5.5&&m<6.5){float s=q.x*2.2,u=q.y*2.2;float p1=smoothstep(.36,.3,length(fract(vec2(s+floor(u)*.5,u))-.5));al*=.9+.16*p1;al*=.95+.08*vn(q*20.);}
else if(m>7.5&&m<8.5){al*=.72+.38*step(.12,fract((abs(N.x)>.5?vO.z:vO.x)*7.));}
else if(m>8.5&&m<9.5){float s=floor(vO.x*7.);al*=.72+.4*h1(vec2(s,floor(vO.z*1.1+h1(vec2(s,2.))*3.)));al*=.6+.4*smoothstep(0.,.05,fract(vO.x*7.));}
else if(m>10.5&&m<11.5){al=mix(al,vec3(.95),step(abs(vL.x),.5)*step(abs(vL.y),.45));}
// snow lies on everything that looks up outside
if((m>6.5&&m<7.5||m>.5&&m<1.5&&part!=2.)&&N.y>.6){al=mix(vec3(.74,.73,.76),al,.12);}
if(m>6.5&&m<7.5&&abs(N.y)<.6){al*=.85+.3*vn(q*5.);al=mix(al,vec3(.74,.73,.76),smoothstep(.93,.99,vL.y)*.8);}
vec3 c;
if(m>1.5&&m<2.5){ // window: a room behind the glass
 float L=lit(fl,min(room,4.));vec3 R=reflect(V,N);vec3 sky=mix(vec3(.10,.075,.07),vec3(.035,.032,.045),clamp(R.y*1.5,0.,1.));float fr=.08+.6*pow(1.-abs(dot(V,N)),4.);
 float y0=1.+(fl-1.)*3.;vec3 P=vec3(vO.x-(room<1.5?-5.6:room<2.5?-1.7:room<3.5?1.1:5.4),vO.y-y0,0.);vec3 hb=vec3(room<1.5?2.6:room<2.5?1.3:room<3.5?1.5:2.8,2.7,4.6);vec3 d=V;d.z=min(d.z,-.05);
 float tx=((d.x>0.?hb.x:-hb.x)-P.x)/d.x,ty=((d.y>0.?hb.y:0.)-P.y)/d.y,tz=-hb.z/d.z;float t=min(tx,min(ty,tz));vec3 H=P+d*t;
 float hs=h1(vec2(fl,room));vec3 wc=mix(vec3(.75,.55,.34),mix(vec3(.62,.6,.5),vec3(.7,.42,.32),hs),.6);vec3 tint=hs>.86?vec3(.72,.84,1.):hs<.12?vec3(1.,.72,.62):vec3(1.,.74,.44);
 float at=1./(1.+dot(H-vec3(0.,2.3,-2.2),H-vec3(0.,2.3,-2.2))*.3);vec3 rc=wc*tint*(at*1.9+.12);if(ty<tx&&ty<tz&&d.y<0.)rc*=vec3(.55,.42,.32);if(tz<tx&&tz<ty){rc*=1.-.55*step(.35,h1(floor(vec2(H.x*1.3+hs*9.,1.))))*step(H.y,.7+1.2*h1(floor(vec2(H.x*1.3+hs*9.,3.))));}
 rc+=tint*smoothstep(.32,.1,length((H-vec3(0.,2.45,-2.2)).xz))*step(d.y,99.)*step(0.,d.y)*1.2;
 float cu=smoothstep(.62,.72,abs(vL.x)+.06*sin(vL.y*2.))*step(.25,h1(vec2(room,fl*2.3)));vec3 cc=mix(vec3(.62,.3,.2),vec3(.7,.62,.45),h1(vec2(fl*1.3,room)));rc=mix(rc,cc*tint*(.55+.35*sin(vL.x*46.))*.9,cu*.85);
 c=rc*L*1.25+sky*(fr+.25)+vec3(.012,.013,.018);if(room>4.5)c=rc*L*.5+sky*(fr+.5);
}else if(m>11.5&&m<12.5){c=vec3(.0012,.001,.001);}
else if(m>2.5&&m<3.5){float on=part>1.5&&part<2.5?max(lit(fl,room),room<2.5&&room>1.5?.7:0.):1.;c=al*(1.9*on+.06);}
else if(m>9.5&&m<10.5){float fk=step(.03,fract(sin(floor(uTime*9.)*12.9)*437.)+step(.2,abs(seed-.5)));c=mix(al*.1,vec3(1.,.36,.2)*2.2+vec3(.5,.28,.2),uSign*mix(.35,1.,fk));}
else{
 bool in_=part>1.5&&part<2.5&&room>.5;
 vec3 Ld=normalize(vec3(-.5,.78,.62));float nl=max(dot(N,Ld),0.);float sh=1.;
 if(nl>0.){vec4 s=uLVP*vec4(vW+N*.06,1.);vec3 u=s.xyz*.5+.5;if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.&&u.z<1.){float t=1./float(textureSize(uSh,0).x);u.z-=.0012;sh=.25*(texture(uSh,u+vec3(-.7,-.7,0)*t)+texture(uSh,u+vec3(.8,-.6,0)*t)+texture(uSh,u+vec3(-.6,.8,0)*t)+texture(uSh,u+vec3(.7,.7,0)*t));}}
 vec3 amb=mix(vec3(.050,.042,.044),vec3(.150,.122,.122),N.y*.5+.5);
 float ao=1.;if(part<.5&&N.y>.5){vec2 g=max(abs(vW.xz)-vec2(8.4,5.5),0.);ao=mix(.35,1.,smoothstep(0.,3.4,length(g)));}
 if(part>.5&&part<1.5)ao*=.8+.2*smoothstep(5.4,6.4,vO.z);
 vec3 lg=amb*ao+vec3(.27,.225,.235)*nl*sh;
 for(int i=0;i<4;i++){vec3 d=uLamp[i]-vW;float r2=dot(d,d);lg+=WARM*max(dot(N,d)/sqrt(r2),0.)*(7.5/(1.2+r2*.42))*smoothstep(1100.,0.,r2);}
 {vec3 d=vec3(-1.7,3.1,6.9)-vW;float r2=dot(d,d);if(part<1.5)lg+=WARM*max(dot(N,d)/sqrt(r2)*.8+.2,0.)*(1.1/(.6+r2*.6))*(1.-uOpen.w);}
 if(part<.5&&N.y>.5&&vW.z>5.5){float g=exp(-max(vW.z-5.5,0.)*.22)*exp(-max(abs(vW.x)-8.,0.)*.4);float s=0.;for(int i=1;i<10;i++)s+=uLit[i]/9.;lg+=vec3(.30,.17,.07)*g*s*(1.-uOpen.x);}
 if(in_){float cx=room<1.5?-5.6:room<2.5?-1.7:room<3.5?1.1:5.4,hw=room<1.5?2.6:room<2.5?1.3:room<3.5?1.45:2.75,y0=1.+(fl-1.)*3.;vec3 lp=vec3(cx,y0+1.95,2.35),d=lp-vO;float r2=dot(d,d);float on=room<2.5&&room>1.5?.45:lit(fl,room)*(room>2.5&&room<3.5?.55:1.);vec3 tc=room<2.5&&room>1.5?vec3(.78,.9,.74):vec3(1.,.72,.42);
  float b1=min(vO.y-y0,y0+2.75-vO.y),b2=hw-abs(vO.x-cx),b3=vO.z+.3;float a1=abs(N.y)>.5?min(b2,b3):abs(N.x)>.5?min(b1,b3):min(b1,b2);float ra=mix(.45,1.,smoothstep(0.,.55,a1));
  float wr=max((dot(N,d)/sqrt(r2)+.35)/1.35,0.);lg=lg*.35+tc*on*ra*(min(wr*1.9/(.9+r2*.40),1.02)+.13)+tc*.012;}
 else if(part>1.5&&part<2.5){float s=0.;int i=int(fl+.5);s=uLit[i];lg+=vec3(1.,.72,.42)*s*.10;}
 c=al*lg*1.55;
 if(m>4.5&&m<5.5&&abs(N.y)<.5){vec2 g=(abs(N.x)>.5?vW.zy:vW.xy)/vec2(3.1,2.9);vec2 id=floor(g),f=fract(g);float w=step(.24,f.x)*step(f.x,.76)*step(.3,f.y)*step(f.y,.8);float r=h1(id+floor(vS.xy));c=mix(c,vec3(.02,.02,.026),w*.8);c+=w*step(.56,r)*mix(vec3(1.,.6,.28),vec3(.75,.8,.8),step(.93,r))*(.25+.5*h1(id*1.7))*.7;c*=mix(.7,1.,step(.03,f.x)*step(.035,f.y));}
}
float fg=1.-exp(-pow(max(dist-26.,0.)*.0105*uFogK,1.25));float gh=exp(-max(vW.y,0.)*.018);vec3 fc=uFog*(1.+.55*pow(max(1.-abs(V.y+.02)*2.4,0.),2.));c=mix(c,fc,clamp(fg*mix(.72,1.,gh),0.,1.));
c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(.4545));o=vec4(c,1.);}`;
const SV=`#version 300 es
precision highp float;const vec2 P[3]=vec2[3](vec2(-1,-1),vec2(3,-1),vec2(-1,3));out vec2 u;void main(){u=P[gl_VertexID];gl_Position=vec4(u,.99999,1.);}`;
const SF=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform mat4 uI;uniform vec3 uEye,uFog;uniform float uTime;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
void main(){vec4 q=uI*vec4(u,1.,1.);vec3 d=normalize(q.xyz/q.w-uEye);float y=max(d.y,0.);vec2 p=d.xz/(y+.22)*1.3+uTime*.006;float n=vn(p)*.5+vn(p*2.1+3.)*.28+vn(p*4.3+7.)*.14;
vec3 c=uFog*(1.+.55*pow(max(1.-abs(d.y+.02)*2.4,0.),2.));vec3 z=vec3(.052,.043,.052);c=mix(c,z*(.65+n*1.25),smoothstep(.03,.62,y));c*=.86+.32*n*smoothstep(0.,.3,y);
c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(.4545))+(h1(gl_FragCoord.xy)-.5)/220.;o=vec4(c,1.);}`;
const DV=`#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 iC;layout(location=3)in vec4 iS;layout(location=4)in vec4 iK;layout(location=5)in vec4 iM;uniform mat4 uVP;uniform vec4 uOpen;
void main(){vec3 p=aP*iS.xyz;float c=cos(iC.w),s=sin(iC.w);p.xy=mat2(c,s,-s,c)*p.xy;c=cos(iS.w);s=sin(iS.w);p.xz=mat2(c,-s,s,c)*p.xz;p+=iC.xyz;float t=iM.x,f=iM.y;if(t>.5){float k=clamp(uOpen.x*1.7-(9.-f)*.08,0.,1.);k=k*k*(3.-2.*k);p.y+=max(f-1.,0.)*uOpen.y;if(t<1.5)p.z+=k*7.+uOpen.w*26.;else if(t>2.5&&t<3.5)p.x+=sign(iC.x)*k*3.6;else if(t>3.5&&t<4.5)p.y+=k*2.6;else if(t>4.5)p.z-=k*3.;}
gl_Position=uVP*vec4(p,1.);if(t>.5&&t<1.5&&uOpen.w>.5||iK.w>4.5&&iK.w<5.5)gl_Position=vec4(2.,2.,2.,1.);}`;
const DF=`#version 300 es
precision mediump float;void main(){}`;
const PV=`#version 300 es
precision highp float;layout(location=0)in vec4 a;uniform mat4 uVP;uniform vec3 uEye,uDir;uniform float uTime,uPx;out float vA;
void main(){vec3 b=vec3(46.,34.,46.);vec3 p=a.xyz*b;p.y-=uTime*(1.1+a.w*.9);p.x+=sin(uTime*.5+a.w*40.)*.6-uTime*.5;p.z+=cos(uTime*.4+a.w*30.)*.5;vec3 c=uEye+uDir*17.;p=mod(p-c+b*.5,b)-b*.5+c;gl_Position=uVP*vec4(p,1.);float d=gl_Position.w;gl_PointSize=clamp(uPx*(.05+.05*a.w)/max(d,.5),1.,22.);vA=smoothstep(1.2,3.5,d)*smoothstep(38.,10.,d)*step(0.05,p.y)*clamp(uPx*.09/max(d,.5),.25,1.);if(p.z<5.6&&p.z>-5.6&&abs(p.x)<8.6&&p.y<29.)vA=0.;}`;
const PF=`#version 300 es
precision mediump float;in float vA;out vec4 o;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.12,d)*vA*.6;o=vec4(vec3(.86,.80,.78),a);}`;
const sh=(t,s)=>{const q=gl.createShader(t);gl.shaderSource(q,s);gl.compileShader(q);if(!gl.getShaderParameter(q,gl.COMPILE_STATUS))throw new Error('house: '+gl.getShaderInfoLog(q));return q};
const prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('house link: '+gl.getProgramInfoLog(p));const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const k=gl.getActiveUniform(p,i).name.replace('[0]','');u[k]=gl.getUniformLocation(p,k)}return{p,u}};
const P=prog(V,F),S=prog(SV,SF),DP=prog(DV,DF),SN=prog(PV,PF);
// ---------------------------------------------------------------- buffers
const cube=[];{const f=[[0,1,2,1],[0,1,2,-1],[1,2,0,1],[1,2,0,-1],[2,0,1,1],[2,0,1,-1]];for(const[a,b,c,s]of f){const v=(p,q)=>{const r=[0,0,0];r[a]=s;r[b]=p*s;r[c]=q;return r},n=[0,0,0];n[a]=s;const g=[v(-1,-1),v(1,-1),v(1,1),v(-1,-1),v(1,1),v(-1,1)];for(const w of g)cube.push(...w,...n)}}
const vao=gl.createVertexArray();gl.bindVertexArray(vao);let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(cube),gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12);
b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(D),gl.STATIC_DRAW);for(let i=0;i<4;i++){gl.enableVertexAttribArray(2+i);gl.vertexAttribPointer(2+i,4,gl.FLOAT,false,64,i*16);gl.vertexAttribDivisor(2+i,1)}
const NS=low?450:1500,sv=gl.createVertexArray();gl.bindVertexArray(sv);b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(Array.from({length:NS*4},()=>rnd())),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,16,0);
const ev=gl.createVertexArray();gl.bindVertexArray(null);
const SM=low?1024:2048,st=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,st);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT16,SM,SM,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_SHORT,null);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,k,v);
const sf=gl.createFramebuffer();
// ---------------------------------------------------------------- matrices
const mul=(a,b)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)o[i*4+j]=a[j]*b[i*4]+a[4+j]*b[i*4+1]+a[8+j]*b[i*4+2]+a[12+j]*b[i*4+3];return o};
const nrm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const look=(e,t,up=[0,1,0])=>{const z=nrm(e.map((v,i)=>v-t[i])),x=nrm(crs(up,z)),y=crs(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dt(x,e),-dt(y,e),-dt(z,e),1])};
const persp=(fov,asp,n,f,cx,cy)=>{const t=1/Math.tan(fov/2);return new Float32Array([t/asp,0,0,0,0,t,0,0,-cx,-cy,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0])};
const inv=m=>{const o=new Float32Array(16),a=m;const b=[a[0]*a[5]-a[1]*a[4],a[0]*a[6]-a[2]*a[4],a[0]*a[7]-a[3]*a[4],a[1]*a[6]-a[2]*a[5],a[1]*a[7]-a[3]*a[5],a[2]*a[7]-a[3]*a[6],a[8]*a[13]-a[9]*a[12],a[8]*a[14]-a[10]*a[12],a[8]*a[15]-a[11]*a[12],a[9]*a[14]-a[10]*a[13],a[9]*a[15]-a[11]*a[13],a[10]*a[15]-a[11]*a[14]];let d=b[0]*b[11]-b[1]*b[10]+b[2]*b[9]+b[3]*b[8]-b[4]*b[7]+b[5]*b[6];d=1/d;
 o[0]=(a[5]*b[11]-a[6]*b[10]+a[7]*b[9])*d;o[1]=(a[2]*b[10]-a[1]*b[11]-a[3]*b[9])*d;o[2]=(a[13]*b[5]-a[14]*b[4]+a[15]*b[3])*d;o[3]=(a[10]*b[4]-a[9]*b[5]-a[11]*b[3])*d;o[4]=(a[6]*b[8]-a[4]*b[11]-a[7]*b[7])*d;o[5]=(a[0]*b[11]-a[2]*b[8]+a[3]*b[7])*d;o[6]=(a[14]*b[2]-a[12]*b[5]-a[15]*b[1])*d;o[7]=(a[8]*b[5]-a[10]*b[2]+a[11]*b[1])*d;o[8]=(a[4]*b[10]-a[5]*b[8]+a[7]*b[6])*d;o[9]=(a[1]*b[8]-a[0]*b[10]-a[3]*b[6])*d;o[10]=(a[12]*b[4]-a[13]*b[2]+a[15]*b[0])*d;o[11]=(a[9]*b[2]-a[8]*b[4]-a[11]*b[0])*d;o[12]=(a[5]*b[7]-a[4]*b[9]-a[6]*b[6])*d;o[13]=(a[0]*b[9]-a[1]*b[7]+a[2]*b[6])*d;o[14]=(a[13]*b[1]-a[12]*b[3]-a[14]*b[0])*d;o[15]=(a[8]*b[3]-a[9]*b[1]+a[10]*b[0])*d;return o};
const lampPos=new Float32Array(LAMPS.flatMap(([x,z,s])=>[x+s*1.2,5.9,z]));
let lastOpen='';const LV=mul((()=>{const w=34,n=1,f=130;return new Float32Array([1/w,0,0,0,0,1/w,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1]) })(),look([-32,64,40],[0,14,0]));
// q: {eye,at,fov,cx,cy,open:[out,gap,sides,gone],sign,lit:Float32Array(10),fog,fogk}
return{count:N,draw(q,time,w,h){
 const fbo=gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING),key=q.open.map(v=>v.toFixed(3)).join();
 gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.depthMask(true);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);
 if(key!==lastOpen){lastOpen=key;gl.bindFramebuffer(gl.FRAMEBUFFER,sf);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,st,0);gl.drawBuffers([gl.NONE]);gl.viewport(0,0,SM,SM);gl.clearDepth(1);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(DP.p);gl.uniformMatrix4fv(DP.u.uVP,false,LV);gl.uniform4fv(DP.u.uOpen,q.open);gl.bindVertexArray(vao);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,2);gl.drawArraysInstanced(gl.TRIANGLES,0,36,N);gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,fbo)}
 gl.viewport(0,0,w,h);gl.clearColor(.1,.08,.08,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 const VP=mul(persp(q.fov,w/h,.25,420,q.cx||0,q.cy||0),look(q.eye,q.at,q.up));const fog=q.fog||[.215,.150,.130];
 gl.useProgram(P.p);gl.uniformMatrix4fv(P.u.uVP,false,VP);gl.uniformMatrix4fv(P.u.uLVP,false,LV);gl.uniform3fv(P.u.uEye,q.eye);gl.uniform3fv(P.u.uFog,fog);gl.uniform4fv(P.u.uOpen,q.open);gl.uniform1f(P.u.uTime,time);gl.uniform1f(P.u.uSign,q.sign);gl.uniform1f(P.u.uFogK,q.fogk||1);gl.uniform1fv(P.u.uLit,q.lit);gl.uniform3fv(P.u.uLamp,lampPos);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,st);gl.uniform1i(P.u.uSh,0);gl.bindVertexArray(vao);gl.drawArraysInstanced(gl.TRIANGLES,0,36,N);
 gl.disable(gl.CULL_FACE);gl.depthFunc(gl.LEQUAL);gl.useProgram(S.p);gl.uniformMatrix4fv(S.u.uI,false,inv(VP));gl.uniform3fv(S.u.uEye,q.eye);gl.uniform3fv(S.u.uFog,fog);gl.uniform1f(S.u.uTime,time);gl.bindVertexArray(ev);gl.drawArrays(gl.TRIANGLES,0,3);
 gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(SN.p);gl.uniformMatrix4fv(SN.u.uVP,false,VP);gl.uniform3fv(SN.u.uEye,q.eye);gl.uniform3fv(SN.u.uDir,nrm(q.at.map((v,i)=>v-q.eye[i])));gl.uniform1f(SN.u.uTime,time);gl.uniform1f(SN.u.uPx,h/Math.tan(q.fov/2)*.5*1.3);gl.bindVertexArray(sv);gl.drawArrays(gl.POINTS,0,NS);
 gl.disable(gl.BLEND);gl.depthMask(true);gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(null);
}}};
