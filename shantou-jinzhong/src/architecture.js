 // Shared architectural details. Distances use world metres in the illustrated scene.
 const white=0xfff9ec, basalt=0x62696a, pearl=0xf4f0e1, tea=0x4a7475, plum=0x8a352b;
 const at=(x,y,z,fn)=>group(x,y,z,0,fn);
 function lawn(x,z,w,d,h=.15,c=0x749e50){box(x,h-.08,z,w,.16,d,c,K.lawn)}
 function paving(x,z,w,d,h=.156,c=0xd8c7ac){box(x,h-.068,z,w,.136,d,c,K.tile)}
 function copse(x,z,w,d,n,h=11,limit=()=>true){
  for(let i=0;i<n;i++){let X=x+R(-.5,.5)*w,Z=z+R(-.5,.5)*d;if(limit(X,Z))pine(X,Z,R(.6,1.31)*h,true)}
 }
 function railRun(x,y,z,length,angle=0,H=1,stone=false){
  group(x,y,z,angle,()=>{
   const span=Math.ceil(length/(stone?2.4:2.9)),c=stone?0xe1dac6:0x53696b;
   for(let i=0;i<=span;i++){
    let X=(i/span-.5)*length;
    box(X,H*.5,0,stone?.23:.087,H,stone?.23:.087,c);
    if(stone){box(X,H+.01,0,.28,.14,.28,pearl);ball(X,H+.16,0,.095,.135,.095,pearl,0,'orb')}
   }
   for(let j=0;j<3;j++)box(0,H*(.29+.33*j),0,length,stone?(j===1?.41:.112):.057,stone?.146:.069,c);
   solid(0,0,length,.116,0,0,H);
  })
 }
 function flowering(x,z,w,d,c=0xe987a6){
  box(x,.21,z,w,.22,d,0xc8b6a8,K.stone);box(x,.46,z,w-.14,.48,d-.14,0x47743d,K.leaf);
  for(let i=0;i<w*d*1.55;i++){
   let X=x+R(.26-w/2,w/2-.26),Z=z+R(.26-d/2,d/2-.26),r=R(.163,.42);
   ball(X,R(.6,.79),Z,r,r*.75,r*1.18,col(rnd()<.48?c:0x679645,R(.82,1.22)),K.leaf,'bud')
  }solid(x,z,w,d,0,0,.8);ao(x,z,w,d,.5,.6)
 }
 function oldTree(x,z,h=13){
  const s=h/13;
  at(x,0,z,()=>{
   solid(0,0,1.14*s,1.14*s);ao(0,0,7*s,7*s,.49,3*s);
   for(let j=0;j<9;j++){
    const a=j*2.4,dx=sin(a),dz=cos(a),w=R(.75,1.3)*s;
    rod([dx*1.79*w,.1,dz*1.79*w],[dx*.18*s,2.4*w,dz*.18*s],.255*s,0x72533b,K.wood);
    let p=[dx*.17*s,2*w,dz*.17*s],q=[dx*1.54*w,5*s,dz*1.54*w],t=[dx*4.24*w,7.68*s,dz*4.24*w];
    rod(p,q,.385*s,0x6f5039,K.wood);rod(q,t,.202*s,0x68513d,K.wood);
    for(let k=0;k<3;k++){
     let b=a+R(-.77,.77),L=R(.83,1.47)*w,m=[sin(b)*4.05*L,R(8.5,11.6)*s,cos(b)*4.05*L];
     rod(t,m,.106*s,0x6d543d,K.wood);let r=R(2,3.58)*s;
     ball(...m,r*1.32,r*.85,r,pick(canopy),K.leaf);
     for(let i=0;i<5;i++){
      let c=i*2.4,s1=R(.36,.79)*r;
      ball(m[0]+r*sin(c),m[1]+R(-.73,.71)*r,m[2]+r*cos(c),s1*1.15,s1*.94,s1,pick(canopy),K.leaf,'bud')
     }
    }
    if(j%2===0)rod([t[0],1.45+s*R(0,3.8),t[2]],t,.029*s,0x604a35,K.wood,5)
   }
   ball(0,11*s,0,5.2*s,3.4*s,5*s,0x538047,K.leaf)
  })
 }
 function arched(x,y,z,r,deep,c,thick=.34){
  let p=[],ix=[];
  for(let i=0;i<=24;i++){
   let a=PI*i/24;
   for(let [rad,Z] of [[r,deep/2],[r+thick,deep/2],[r+thick,-deep/2],[r,-deep/2],[r,deep/2]])
    p.push([x+cos(a)*rad,y+sin(a)*rad,z+Z]);
   if(i)for(let j=0;j<4;j++){let n=i*5+j;ix.push(n-5,n,n+1,n-5,n+1,n-4)}
  }shape(p,ix,c,K.stone)
 }
 function fen(x,y,z,w,h,c=0x456774,m=true){
  box(x,y,z,w+.16,h+.14,.176,0xe9e2d2);box(x,y,z+.08,w,h,.14,c,rnd()<.39?K.lit:K.window);
  if(m){
   box(x,y+h*.218,z+.185,w,.052,.054,0xcad0c6);
   let n=Math.ceil(w/1.3);
   for(let j=1;j<n;j++)box(x-w*.5+j*w/n,y,z+.178,.056,h,.059,0xdfdfcd)
  }
  box(x,y-h*.5-.073,z+.114,w+.3,.13,.36,pearl)
 }
 function wing(x,z,w,d,levels=4,angle=0,opt={}){
  const {paint=0xece9d9,accent=0xad4834,glass=0x466d78,pitch=3.77,bay=5.02,open=true,sills=true,tower=false,base=.125,plain=false}=opt;
  group(x,base,z,angle,()=>{
   const height=levels*pitch,num=Math.max(2,round(w/bay)),B=w/num;
   solid(0,0,w,d,0,0,height+.83);ao(0,0,w+1,d+1,.83,2.6);
   box(0,height/2,0,w,height,d,paint);box(0,.4,0,w+.12,.8,d+.18,0xa9a59a,K.stone);
   for(let floorN=0;floorN<levels;floorN++){
    let y=floorN*pitch;
    for(let signV of [-1,1])group(0,y,signV*d*.5,signV===1?0:PI,()=>{
     let porch=open&&signV===1;
     for(let i=0;i<num;i++){
      let X=(i-(num-1)/2)*B;
      fen(X,1.94,.04,B*.793,pitch*.506,glass,!plain);
      if(porch&&i%3===1){
       box(X+B*.34,1.2,.198,1.2,2.4,.17,tea,K.window);box(X+B*.34,1.2,.317,.06,2.4,.088,ivory)
      }
     }
     if(porch){
      box(0,.135,1.15,w+.3,.27,2.48,concrete,K.stone);box(0,.18,2.36,w+.47,.23,.23,paint);
      if(floorN>0){
       box(0,.642,2.21,w,.775,.21,paint);box(0,1.079,2.22,w+.18,.145,.345,accent);
       for(let m=0;m<2;m++)box(0,1.14+m*.18,2.19,w,.045,.063,rail);
       if(sills)for(let j=0;j<num;j++){let X=(j-(num-1)/2)*B;box(X,.825,2.362,B-.51,.17,.082,accent)}
      }
      for(let i=0;i<=num;i++){
       let X=i*B-w*.5;box(X,pitch/2,2.058,.364,pitch,.479,paint);if(floorN===0)solid(X,2.058,.365,.48,0,0,pitch)
      }
      box(0,pitch-.223,2.213,w+.37,.43,.47,paint);
      box(0,pitch-.262,2.472,w+.39,.108,.073,accent);
      for(let j=0;j<num;j+=2){let X=(j-(num-1)/2)*B;box(X,pitch-.243,1.15,1.55,.071,.132,0xffedc6,K.lamp)}
     }else box(0,pitch-.085,.075,w+.11,.17,.317,paint);
    });
    for(let j of [-1,1])group(j*w/2,y,0,j*PI/2,()=>{
     for(let s of [-1,1])fen(s*d*.245,2.04,.032,Math.min(d*.22,2.84),1.87,glass,false);
     box(0,pitch-.144,.056,d+.27,.29,.147,paint)
    })
   }
   let o=open?2.5:0;
   box(0,height+.107,o/2,w+.95,.375,d+o+.94,pearl);box(0,height+.385,o/2,w+.68,.191,d+o+.62,accent);
   box(0,height+.54,o/2,w,.22,d+o,0x879096,K.roof);
   for(let s of [-1,1]){
    box(0,height+.76,o/2+(d+o)*.5*s,w+.18,.473,.19,paint);
    box(w*.5*s,height+.78,o/2,.23,.48,d+o,paint)
   }
   if(tower){
    for(let s of [-1,1]){
     let X=s*(w*.5-2.37);
     cyl(X,height*.51,d*.5+1.6,2.37,height*1.02,paint,24);
     for(let i=0;i<levels;i++)cyl(X,i*pitch+2.18,d*.5+1.6,2.41,1.11,glass,24,K.window);
     cyl(X,height+.41,d*.5+1.6,2.61,.28,accent,24);solid(X,d*.5+1.78,4.11,3.88,0,0,height+.4)
    }
   }
   box(w*.23,height+1.08,-d*.13,Math.min(w*.23,7.85),1.27,4.11,paint);
   box(w*.23,height+1.81,-d*.13,Math.min(w*.23,7.85)+.42,.21,4.53,0x929994)
  })
 }
 function fieldLights(x,z,y=13,angle=0){
  group(x,0,z,angle,()=>{
   cyl(0,y/2,0,.13,y,rail,12);cyl(0,.68,0,.235,1.36,metal,12);solid(0,0,.46,.46);
   box(0,y+.28,0,3.1,1.56,.18,metal);
   for(let i=-2;i<=2;i++)for(let j=0;j<=1;j++)box(i*.585,y-.058+j*.67,.156,.51,.574,.19,0xeffaff,K.lamp);
   lamp(0,y+.22,.4,3.1,1)
  })
 }
 function lanes(x,z,w,d,n=4,angle=0){
  group(x,0,z,angle,()=>{
   let l=(d-w)*.5,r=w*.5,W=r-n*.93;
   box(0,.155,0,w,.088,l*2+.09,0xc85840,K.track);
   box(0,.22,0,W*2,.056,l*2+.12,0x52944e,K.lawn);
   for(let s of [-1,1]){
    cyl(0,.153,s*l,r,.085,0xc85840,96,K.track);cyl(0,.21,s*l,W,.053,0x52944e,96,K.lawn);
    for(let i=0;i<=n;i++){
     let rad=W+i*.93;
     ring(0,s*l,rad-.044,rad+.044,.252,white,0,s===-1?-PI/2:PI/2,s===-1?PI/2:3*PI/2,48);
     box(rad*s,.254,0,.089,.011,2*l,white)
    }
   }
   for(let i=0;i<12;i++)box(0,.262,((i+.5)/12-.5)*2*l,(W-.28)*2,.02,l/6,i%2?0x4d8f4b:0x64a056,K.lawn);
   const line=(x,z,X,Z)=>seg(x,z,X,Z,.127,.287,.022,white);
   let A=W-2.04,B=l+3.42;
   line(-A,0,A,0);ring(0,0,3.54,3.666,.301,white,0,0,tau,49);
   for(let s of [-1,1]){
    line(s*A,-B,s*A,B);line(-A,s*B,A,s*B);line(-5,s*(B-4),5,s*(B-4));
    for(let j of [-1,1]){
     line(j*5,s*B,j*5,s*(B-4));rod([j*2.2,.29,s*B],[j*2.2,2.43,s*B],.062,white);rod([j*2.2,.32,s*(B+1.42)],[j*2.2,2.43,s*B],.055,white);
     solid(j*2.2,s*B,.15,.18);
    }
    rod([-2.2,2.43,s*B],[2.2,2.43,s*B],.071,white);
    for(let i=0;i<=20;i++){let X=(i/20-.5)*4.4;rod([X,.29,s*(B+1.42)],[X,2.43,s*B],.014,white,0,5)}
   }
   floor(0,0,w,d,.27)
  })
 }
 function horizon(){
  for(let l=0;l<4;l++){
   const p=[],ix=[];
   for(let j=0;j<=240;j++){
    let a=j*tau/240,u=a+.2*l,
     h=37+l*24+sin(4*u+.65)*14+cos(13*u)*8+sin(23*u)*3+R(0,4)+max(0,cos(a-.96))*38,
     r=470+l*158+30*sin(3*u);
    for(let i=0;i<=6;i++){
     let t=i/6,d=r-128*(1-t)+R(-5,5);p.push([sin(a)*d,h*(t*.86+t*t*.14)+R(-6,4)-10,-cos(a)*d]);
     if(j&&i){let n=j*7+i;ix.push(n-8,n-7,n-1,n-1,n-7,n)}
    }
   }shape(p,ix,[0x447361,0x507776,0x708799,0x8590a5][l],K.distant)
  }
 }
 function town(x0,z0,cols,rows,rotation=0,old=true){
  group(x0,0,z0,rotation,()=>{
   for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    let X=(i-cols*.5)*(old?14:24),Z=(j-rows*.5)*(old?19:25),w=R(9,13.2)*(old?1:1.62),d=R(9,15)*(old?1:1.31);
    let levels=old?round(R(1.6,4.4)):round(R(4,14)),height=levels*3.16;
    if(rnd()>(old?.87:.71)){pine(X,Z,R(6,10),true);continue}
    group(X,0,Z,R(-.12,.12),()=>{
     box(0,height/2,0,w,height,d,pick([0xe1d5bc,0xd9d0bf,0xbcb7aa,0xb1b1a3,0xded3c9]),K.distant);
     if(old){
      for(let s of [-1,1])box(0,height+.88,s*d*.252,w+.76,.26,d*.57,pick([0x625b54,0x78655b,0x525860,0x855650]),K.roof,0,s*.279);
      box(0,height+1.75,0,w+1,.23,.283,0x75665a)
     }else box(0,height+.77,0,w*.55,1.6,d*.57,0xc6b7a3,K.distant);
     for(let s of [-1,1])for(let k=0;k<levels;k++)box(0,1.736+k*3.16,s*(d*.5+.02),w-.92,1.23,.14,0x5b7277,rnd()>.865?K.lit:K.window)
    })
   }
  })
 }
  const green=0x76a454, hedge=0x4d8136, trunk=0x805035, walk=0xdbcdb6, granite=0xb9aaaa;
  const canopy=[0x44854c,0x649a49,0x3f7948,0x528f51,0x7aa34a,0x378058,0x6b9043];
  function pine(x,z,h=8,dense=false,bloom=0){
   let b=pick(canopy),f=h/8,rr=R(.84,1.2);
   if(!dense){
    cyl(x,h*.36,z,h*.023,h*.72,trunk,8,K.wood);ao(x,z,h*.58,h*.58,.43,f*2);solid(x,z,h*.044,h*.044);
    for(let i=0;i<3;i++){let a=tau*i/3+.2;rod([x,h*.37,z],[x+sin(a)*1.71*f,h*.69,z+cos(a)*1.71*f],f*.115,trunk,K.wood,5)}
   }else cyl(x,h*.3,z,h*.025,h*.6,trunk,5);
   let n=dense?5:11;
   for(let i=0;i<n;i++){
    let a=i*2.4,fi=i/n,r=fi===0?0:(.1+.17*fi)*h*rr,sz=f*R(1.35,2.05);
    let x1=x+sin(a)*r,z1=z+cos(a)*r,y=h*(.925-.239*fi)+R(-.45,.45);
    ball(x1,y,z1,sz*1.17,sz*R(.8,1.2),sz,bloom&&rnd()>.38?col(bloom,R(.78,1.12)):col(b,R(1-fi*.25,1.2-fi*.17)),K.leaf,dense?'bud':i%4===0?'crown':'bud');
    if(!dense&&i>0){
     for(let q=0;q<5;q++){
      let u=a+R(-1.29,1.29),dy=R(-.6,.8),size=R(.26,.61)*sz;
      ball(x1+cos(u)*sz*.96,y+dy*sz,z1+sin(u)*sz*.96,size*1.3,size*.9,size*1.11,col(bloom&&rnd()<.46?bloom:b,R(.94,1.24)+dy*.12),K.leaf,'bud')
     }
    }
    if(!dense&&i%2===1)ball(x1+sin(a)*sz*.94,y-.54,z1+cos(a)*sz*.95,.65*sz,.55*sz,.63*sz,col(b,R(.87,1.21)),K.leaf,'bud')
   }
  }
  // Each curved frond has a raised spine, notched edges and a downward bend.
  function frond(j){
   const name='棕叶'+j;if(geo[name])return name;
   let p=[],ix=[];
   for(let i=0;i<=16;i++){
    let t=i/16,span=sin(PI*pow(t,.74))*.197*(i%2?.68:1),y=sin(PI*t)*.34+t*(j===0?.46:j===1?-.08:-.58);
    p.push(-span,y-span*.67,t,0,y,t,span,y-span*.67,t);
    let n=i*3;if(i)ix.push(n-3,n,n-2,n-2,n,n+1,n-2,n+1,n-1,n-1,n+1,n+2)
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();
   return define(name,g)
  }
  function palm(x,z,h=9,size=3.29){
   let trunkSize=h>4?.225:.185;
   cyl(x,h/2,z,trunkSize,h,0x99714b,12,K.wood);solid(x,z,trunkSize*2,trunkSize*2);ao(x,z,size,size,.42,size*.41);
   if(h>4)for(let i=0;i<14;i++)cyl(x,h*(.14+i*.061),z,trunkSize+.023,.092,0x694932,8);
   ball(x,h-.15,z,.5,.66,.5,0x564122);
   for(let j=0;j<3;j++)for(let i=0;i<8;i++){
    let a=i*tau/8+j*.4+R(-.1,.1),s=size*R(.84,1.19)*(j===0?.78:1);
    item(frond(j),x,h+.075*(1-j),z,s,s,s,col([0x7dae35,0x4a9239,0x256f3d][j],R(.91,1.16)),K.leaf,a)
   }
  }
  function planter(x,z,w=3,d=3){
   box(x,.28,z,w,.53,d,0x97796a,K.stone);box(x,.55,z,w+.16,.07,d+.16,ivory);
   box(x,.64,z,w-.21,.19,d-.21,hedge,K.leaf);ao(x,z,w,d,.51,.8);solid(x,z,w,d)
  }
  function bench(x,z,a){
   group(x,0,z,a,()=>{
    for(let j=-2;j<=2;j++)box(0,.56,j*.118,2.27,.088,.101,0xa96535,K.wood);
    for(let j=0;j<3;j++)box(0,.75+.14*j,-.21-.043*j,2.25,.108,.086,0xb36e3d,K.wood);
    for(let s of [-1,1]){
     box(.85*s,.32,0,.12,.5,.59,metal);rod([.85*s,.3,-.12],[.85*s,1.09,-.3],.05,metal)
    }solid(0,0,2.25,.63);ao(0,0,2.29,.87,.63,.4)
   })
  }
  function light(x,z,h=4.36){
   cyl(x,h/2,z,.066,h,metal,8);cyl(x,.42,z,.163,.83,slate,8);
   cyl(x,h+.17,z,.228,.48,0xffe6b2,8,K.lamp);cyl(x,h+.46,z,.34,.1,metal,8);
   lamp(x,h+.2,z,1);solid(x,z,.18,.18)
  }
  function court(x,z,a=0){
   group(x,0,z,a,()=>{
    const turf=0x287f78,paint=0xca6444;
    box(0,.098,0,18.5,.144,32.56,paint,K.track);
    box(0,.18,0,15,.045,28,turf,K.track);
    const L=(x,z,X,Z)=>seg(x,z,X,Z,.087,.241,.018,white);
    L(-7.5,0,7.5,0);ring(0,0,1.76,1.85,.26,white,0,0,tau,42);
    for(let i of [-1,1])group(0,0,0,i===1?0:PI,()=>{
     L(-7.5,14,7.5,14);L(-7.5,14,-7.5,-14);
     box(0,.213,11.1,4.9,.025,5.8,paint,K.track);
     L(2.45,8.2,-2.45,8.2);L(2.45,8.2,2.45,14);L(-2.45,8.2,-2.45,14);
     ring(0,8.2,1.73,1.81,.244,white,0,0,tau,32);
     ring(0,12.45,6.68,6.77,.242,white,0,-PI/2,PI/2,44);
     for(let s of [-1,1])L(6.72*s,12.45,6.72*s,14);
     box(0,1.6,15.38,.23,3.2,.28,0x1f6d6a);
     rod([0,2.26,15.38],[0,3.26,12.89],.096,0x19856f);
     box(0,3.47,12.9,1.84,1.1,.11,0xbde0d7);
     box(0,3.39,12.815,.71,.54,.08,0xb95837);box(0,3.39,12.759,.57,.42,.052,trim);
     ring(0,12.5,.209,.263,3.08,0xec5325,0,0,tau,24);
     for(let j=0;j<8;j++){let a=j*PI/4;rod([.22*sin(a),3.08,12.5+.22*cos(a)],[.13*sin(a),2.68,12.5+.13*cos(a)],.012,white,0,5)}
     solid(0,15.38,.4,.4)
    })
   })
  }
 // Curved hipped roofs, swept ridges and hand-built details for the riverside hill.
 function roof(x,y,z,w,d,h,colour=0xc16329){
  group(x,y,z,0,()=>{
   const W=w/2,D=d/2,top=Math.max(.15,W-D*.68),n=Math.max(8,Math.round(w/.53));
   const tileEdge=0xf3a443,shingle=0x923d23;
   function pt(side,u,v){
    let s=side<2?1:-1,l=side%2===1;
    let rise=h*(v*.44+v*v*.56)+h*.264*pow(l?1:abs(u),5)*pow(1-v,3)+.16*pow(abs(u),6)*v;
    let X=l?s*(W+(top-W)*v):u*(W+(top-W)*v),Z=l?u*D*(1-v):s*D*(1-v);
    return [X,rise,Z]
   }
   for(let side=0;side<4;side++){
    let N=side%2?max(6,round(d/.56)):n,p=[],ix=[];
    for(let j=0;j<=N;j++)for(let k=0;k<=7;k++){
     let u=2*j/N-1,v=k/7,q=pt(side,u,v);p.push(q);
     let t=p.length-1;
     if(j&&k)ix.push(t-9,t-8,t,t-9,t,t-1);
     if(k===0&&j){
      let a=p[t-8],b=q;
      for(let dy of [0,-.16,-.28])beam([a[0],a[1]+dy,a[2]],[b[0],b[1]+dy,b[2]],.16,.156,dy===0?tileEdge:dy<-.24?0x314e4a:plum,K.wood);
     }
     if(k&&j%2===0&&j<N){
      let a=p[t-1];rod(a,q,.049,0xe48635,0,5)
     }
    }
    shape(p,ix,colour,K.roof);
    if(!(side%2))for(let s of [-1,1]){
     for(let j=0;j<8;j++)rod(pt(side,s,j/8),pt(side,s,(j+1)/8),.147,tileEdge,0,8);
     let a=pt(side,s,0),b=[a[0]+s*.48,a[1]+.36,a[2]+(side===0?.27:-.27)];
     rod(a,b,.118,tileEdge);rod(b,[b[0]+s*.11,b[1]+.42,b[2]],.086,shingle)
    }
   }
   box(0,h+.19,0,top*2+.44,.46,.385,plum);
   box(0,h+.45,0,top*2+.68,.174,.486,tileEdge);
   for(let s of [-1,1]){
    let v=[s*top,h+.46,0];
    for(let j=1;j<=4;j++){
     let u=j*.25,p=[s*(top+u*1.21),h+.46+.93*u*u,0];
     rod(v,p,.152-u*.064,0xeaa644,0,8);v=p
    }
    for(let j=1;j<=3;j++)rod([s*(top-.21),h+.24,0],[s*(top+j*.266),h+.21+j*.123,0],.124,0x9f4c32)
   }
  })
 }
 function lantern(x,y,z,sz=1){
  at(x,y,z,()=>{
   cyl(0,.52*sz,0,.029*sz,.74*sz,metal,8);
   ball(0,0,0,.374*sz,.463*sz,.372*sz,0xea361d,K.lamp,'orb');
   for(let q of [-1,1])cyl(0,q*.404*sz,0,.221*sz,.119*sz,0xffac39,12,K.gold);
   cyl(0,-.639*sz,0,.056*sz,.41*sz,0xe2a02b,8,K.gold);lamp(0,-.2*sz,.18,.8)
  })
 }
 function plaque(s,x,y,z,scale=.83,wood=0x263b36,ink=0xf3c363){
  const W=scale*(s.length*1.34+.62);
  box(x,y,z,W,1.7*scale,.195,0xb77c39,K.wood);
  box(x,y,z+.092,W-.147,1.7*scale-.15,.12,wood,K.wood);
  sign(s,x,y,z+.16,scale,scale*1.33,ink)
 }
 function hall(x,z,w,d,levels,angle,label,colour=0xbe592a,pavilion=false){
  group(x,0,z,angle,()=>{
   let H=4.54,W=w*.5,D=d*.5,cols=Math.max(2,round(w/4)),num=cols%2===0&&w>14?cols+1:cols;
   ao(0,0,w+.44,d+.44,.72,2);
   for(let j=0;j<3;j++)box(0,.175+j*.132,0,w+1.8-j*.5,.17,d+1.8-j*.5,0xb1aaa1,K.stone);
   floor(0,0,w+1.4,d+1.4,.524);
   for(let f=0;f<levels;f++)at(0,.5+f*H,0,()=>{
    if(f)box(0,0,0,w+.48,.3,d+.48,concrete,K.stone);
    if(!pavilion){
     box(0,H/2,-.45,w-2.43,H,d-3.1,pearl,K.stone);solid(0,-.45,w-2.43,d-3.1,0,0,H);
     for(let s of [-1,1])group(0,0,s*(D-1.55)-.45,s===1?0:PI,()=>{
      for(let i=0;i<num;i++){
       let X=((i+.5)/num-.5)*(w-2.73),W=(w-2.73)/num-.46;
       box(X,1.97,.055,W,3.48,.22,plum,K.wood);
       for(let j=0;j<3;j++){
        let a=X+(j-1)*W*.3;
        box(a,2.333,.177,W*.246,1.71,.094,0x6b5143,rnd()>.45?K.lit:K.window);
        box(a,.795,.174,W*.24,.925,.15,0x883422,K.wood);
        for(let k of [-1,1])box(a+k*W*.06,2.333,.235,.037,1.71,.052,0xa65628,K.wood)
       }
       for(let j=0;j<5;j++)box(X,1.55+j*.376,.241,W,.055,.04,0xb56639,K.wood)
      }
     })
    }
    for(let s of [-1,1]){
     let Z=s*(D-.22);
     for(let i=0;i<=num;i++){
      let X=(i/num-.5)*(w-.44);
      cyl(X,H/2,Z,.212,H,0x973b27,12,K.wood);cyl(X,.27,Z,.291,.54,0xadaca0,12,K.stone);cyl(X,.564,Z,.259,.083,ivory,12);
      for(let n=0;n<3;n++)box(X,H-.711+n*.234,Z,.58+n*.54,.186,.49+n*.17,n===1?0x467368:0xad4726,K.wood);
      if(f===0)solid(X,Z,.45,.45,0,0,H);
     }
     box(0,H-.31,Z,w+.65,.395,.5,0x872f21,K.wood);box(0,H-.722,Z,w-.08,.204,.246,0x39625b,K.wood);
     for(let j=-1;j<=1;j++)box(s*(W-.2),H/2,j*D*.45,.36,H,.36,0x942f24,K.wood);
     if(f>0)railRun(0,0,Z,w,0,1.05,true);
     lantern(s*(W-1.31),H-1.52,D-.24,.94)
    }
    if(f<levels-1)roof(0,H-.12,0,w+2.43,d+2.56,1.12,colour)
   });
   roof(0,.68+levels*H,0,w+3.24,d+3.21,(pavilion?2.54:3.01)+w*.028,colour);
   if(label)plaque(label,0,levels*H-.491,D+.188,w<12?.63:.787)
  })
 }
 function tablet(x,z,h,w,text,angle=0,vertical=true,ink=0xf5c554,rock=0x404a4e){
  group(x,0,z,angle,()=>{
   box(0,.31,0,w*1.208,.55,1.19,basalt,K.stone);box(0,.62,0,w*1.1,.14,.91,0xb8b1a7,K.stone);
   box(0,h/2+.58,0,w,h,.75,rock,K.stone);box(0,h/2+.58,.368,w-.19,h-.17,.057,0x2f373a,K.stone);
   let size=vertical?min(w*.51,h/(1.33*text.length)):min(h*.61,w/(1.28*text.length));
   sign(text,0,h/2+.56,.409,size,size*1.255,ink,vertical);
   solid(0,0,w,1);ao(0,0,w*1.12,1.04,.79,.91)
  })
 }

 function athletics(){
  group(-29,1.32,209,0.7853981634,()=>{
   box(0,.088,0,98,.125,187,0x3b8377,K.track);
   for(let i=-1;i<=1;i+=2){
    cyl(0,.161,i*42.195,46.29,.07,0xc65436,96,K.track);
    cyl(0,.203,i*42.195,36.5,.04,0x4a9346,96,K.lawn);
   }
   box(0,.181,0,92.52,.051,84.4,0xc65436,K.track);
   box(0,.218,0,73,.034,84.4,0x559342,K.lawn);
   for(let j=0;j<=8;j++){
    const r=36.5+1.22*j;
    for(let s of [-1,1]){
     box(s*r,.274,0,.111,.018,84.4,white);
     ring(0,s*42.195,r-.055,r+.055,.283,white,0,s>0?PI/2:-PI/2,s>0?PI*1.5:PI/2,84);
     if(j<8){
      let a=(r-36.5)*tau/r;
      seg(s*r*cos(a),s*(42.195+r*sin(a)),s*(r+1.22)*cos(a),s*(42.195+(r+1.22)*sin(a)),.103,.263,.017,white)
     }
    }
   }
   for(let j=0;j<8;j++){
    let x=-37.11-1.22*j;
    box(x,.263,42.22,1.25,.013,.135,white);
    group(x,.269,44.2,PI/2,()=>item(glyph(''+(j+1)),0,0,0,1.05,.78,.022,white,0,0,-PI/2))
   }

   for(let i=0;i<16;i++)box(0,.239,(i-7.5)*6.75,68.4,.022,6.75,i%2?0x539747:0x61a04f,K.lawn);
   function line(x,z,X,Z,w=.183){seg(x,z,X,Z,w,.262,.016,white)}
   line(-33,0,33,0);ring(0,0,9.1,9.25,.274,white,0);cyl(0,.275,0,.18,.012,white);
   for(let s of [-1,1])group(0,0,s*52.5,s===1?0:PI,()=>{
    line(-33,0,33,0);line(-33,0,-33,-105);cyl(0,.272,-11,.17,.018,white);
    ring(0,-11,9.08,9.22,.275,white,0,-.92,.92,50);
    for(let [w,d] of [[20.16,16.5],[9.16,5.5]]){
     line(-w,0,-w,-d);line(w,0,w,-d);line(-w,-d,w,-d)
    }
    for(let u of [-1,1]){
     rod([3.66*u,.26,0],[3.66*u,2.7,0],.075,white);
     line(3.66*u,0,3.66*u,2.2,.09);
     rod([3.66*u,.28,2.2],[3.66*u,2.7,1.03],.055,white);
     rod([3.66*u,2.7,0],[3.66*u,2.7,1.03],.055,white);
     solid(3.66*u,0,.14,.14);cyl(u*33,.98,0,.036,1.6,white,8);
     shape([[u*33,1.78,0],[u*33,1.25,0],[u*33+.66,1.67,.16]],[0,1,2],0xf8c02d)
    }
    rod([-3.66,2.7,0],[3.66,2.7,0],.077,white);
    for(let i=-18;i<=18;i++)rod([i*.2,.3,2.2],[i*.2,2.7,1.03],.014,white,0,5);
    for(let j=0;j<=10;j++)rod([-3.66,.3+j*.24,2.2-j*.117],[3.66,.3+j*.24,2.2-j*.117],.015,white,0,5)
   });
   for(let x of [-1,1])for(let z of [-1,1])group(48.3*x,0,z*54,atan2(-x,-z),()=>{
    cyl(0,10,0,.21,20,rail,12);cyl(0,1.33,0,.44,2.6,metal,12);solid(0,0,.71,.71);
    box(0,20.7,0,4.55,2.2,.21,metal);
    for(let i=-3;i<=3;i++)for(let j=-1;j<=1;j++)box(i*.62,20.7+j*.69,.12,.54,.58,.18,0xf8f7ed,K.lamp);
    lamp(0,20.84,.46,3.3,1)
   })
  });

 }
