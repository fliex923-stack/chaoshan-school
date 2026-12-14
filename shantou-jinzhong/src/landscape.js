 // SHANTOU · Queshi. A coastal ridge framing the campus and the grass track.
 zone='01 · 礐石山海';
 const saturate=x=>max(0,min(1,x)),ease=x=>saturate(x)**2*(3-2*saturate(x));
 const B=1.32, terrace=13.56, high=23.48, gate=-57;
 const uphill=z=>B+(terrace-B)*saturate((64-z)/70);
 const peak=(x,z,X,Z,rx,rz,h)=>h*Math.exp(-(((x-X)/rx)**2+((z-Z)/rz)**2));
 function lakeDepth(x,z){return ((x-87)/28)**2+((z-218)/51)**2}
 function pitchDistance(x,z){return Math.hypot((x+29)*.708-(z-209)*.706,Math.max(0,abs((x+29)*.706+(z-209)*.708)-45))}
 terrainY=(x,z)=>{
  let g=uphill(z);
  const w=ease((-x-93)/48),e=ease((x-131)/42),n=ease((-z-210)/34);
  let hill=peak(x,z,-162,-113,53,103,51)+peak(x,z,-164,49,47,73,35)+peak(x,z,205,-78,75,163,60)+peak(x,z,179,108,57,68,52)+peak(x,z,-171,151,79,49,45)+peak(x,z,-106,274,82,106,45)+peak(x,z,10,334,114,49,42)+peak(x,z,123,-233,174,62,26)+peak(x,z,-147,-212,68,69,37);
  let ridge=max(w,e,n,ease((z-113)/43)*ease((pitchDistance(x,z)-56)/28)*ease((lakeDepth(x,z)-1.04)*.67));
  let r=sin(.115*x+.021*z)*1.43+1.86*cos(.074*z-.052*x)+sin(.202*z+.125*x)*.81;
  g+=ridge*(hill+r);
  if(z<-207){
   const flank=ease((25-x)/72)+ease((x-115)/62);
   const cutoff=207+flank*22;
   const lower=mix(terrace,-2.37,ease((-z-cutoff)/53));
   g=mix(lower,mix(g,-1.8,ease((-z-229)/80)),flank)
  }
  if(lakeDepth(x,z)<1.18)g=mix(-1.81,g,ease((lakeDepth(x,z)-.71)/.47));
  return g+.115
 };
 const land=(x,z)=>terrainY(x,z)-.105;
 function ground(){
  let p=[],ix=[];
  for(let j=0;j<=202;j++)for(let i=0;i<=172;i++){
   let x=i*4-342,z=j*4-400;
   p.push([x,land(x,z),z]);
   if(i&&j){let k=p.length-1;ix.push(k-174,k-1,k,k-174,k,k-173)}
  }
  shape(p,ix,0x658d56,K.lawn)
 }
 ground();
 box(0,-.469,-445,1560,.93,694,0x307489,K.water);
 box(0,-.86,0,1740,1.1,1600,0x467c86,K.water);
 cyl(87,.143,218,51,.084,0x44937e,96,K.pond);
 for(let i=0;i<47;i++){
  let a=tau*i/47,x=87+26.72*sin(a),z=218+46.82*cos(a);solid(x,z,4,6.74,0,-4,3);
  if(i%3){ball(x,.68,z,1.6,1.31,2.6,0x817e6e,K.stone);ball(x,.57,z+1.4,2.01,1.26,2.34,0x528339,K.leaf)}
 }
 // Custom foliage clusters follow the heightfield. Clearings frame the bay, steps, courts and field.
 function hillside(x,z,h,dense=true,flower=0){at(x,land(x,z)-.19,z,()=>pine(0,0,h,dense,flower))}
 const granitePiece=new T.IcosahedronGeometry(1,1);
 const posData=granitePiece.getAttribute('position');
 for(let i=0;i<posData.count;i++){
  let x=posData.getX(i),y=posData.getY(i),z=posData.getZ(i);
  let r=1+.16*sin(9*x-1.5*y+3*z)+.088*cos(5.44*z+6.2*y);
  posData.setXYZ(i,x*r+.17*y,max(-.87,min(.84,y*r)),z*r+.092*y);
 }
 granitePiece.computeVertexNormals();define('granitePiece',granitePiece);
 function nativeRock(x,z,s){
  let y=land(x,z);
  ball(x,y-.54,z,s*1.25,s*.81,s*1.05,pick([0x90897e,0xa5977f,0x7a766a,0x898275]),0,'granitePiece');
  ball(x+s*.71,y-.7,z+s*.84,s*.68,s*.54,s*.68,0xa9a18e,0,'granitePiece');
 }
 for(let i=0;i<4050;i++){
  let x=R(-262,287),z=R(-276,361);
  if((x>-99&&x<142&&z>-209&&z<122)||pitchDistance(x,z)<63||lakeDepth(x,z)<1.38)continue;
  if(x>-3&&x<148&&z<-206)continue;
  if(z<-225&&land(x,z)<.34)continue;
  if(i%13===0)nativeRock(x,z,R(3.6,9.7));else hillside(x,z,R(6.38,14.8))
 }
 zone='02 · 双檐校门与题字石';
 // Main avenue, low pavilions on both sides, warm stone and orange glazed tiles.
 function ramp(x,z,Z,w,y0,y1,material=0x898a85,k=K.road){
  const len=hypot(z-Z,y1-y0);
  box(x,(y0+y1)*.5-.071,(z+Z)/2,w,.156,len,material,k,0,atan2(y1-y0,z-Z));
  floor(x,(z+Z)/2,w,z-Z,(y0+y1)/2+.031,(y0-y1)/2)
 }
 at(gate,B,82,()=>{
  paving(0,14.55,55,29.48,.074,0xaba794);floor(0,14.55,55,29.4,.09);
  for(let s of [-1,1]){
   let x=s*6.54;
   group(x,0,0,0,()=>{
    box(0,1.84,0,2.45,3.73,2.68,0xb38c73,K.stone);
    box(0,.289,0,2.74,.54,2.89,0x8f7061,K.stone);solid(0,0,2.7,2.83);
    box(0,3.73,0,2.97,.46,3.01,0xd4b291,K.stone);
    for(let u of [-1,1]){
     box(u*.961,2,1.31,.273,3.55,.32,0xd8b59c,K.stone);
     box(u*.961,3.41,1.494,.483,.34,.47,0xf2dab9,K.stone);
    }
    // Separate the sign face from the stone to avoid overlap in head-on views.
    box(0,2.29,1.391,1.653,1.227,.147,0x504037,K.stone);
    sign(s<0?'严谨朴实':'勤奋进取',0,2.33,1.491,.313,.384,0xffdb78);
    box(0,1.244,1.442,1.693,.546,.126,0x5c5148,K.stone);
    for(let j=0;j<2;j++)box(0,1.2+j*.129,1.522,1.27-j*.181,.027,.024,0xddb887,K.gold);
    roof(0,4,0,4.92,5,1.21,0xd3802a);cyl(0,5.673,0,.149,.437,gold,12,K.gold);ball(0,5.956,0,.296,.313,.299,0xd98425,K.gold,'orb');
    at(0,.073,2.14,()=>flowering(0,0,2.67,1.46,0xed3437));ao(0,0,3.1,3.05,.84,.92);
    lamp(0,3.594,1.556,1.06)
   });
   for(let j=0;j<6;j++){
    let X=s*(9.77+j*3.51);
    box(X,1.304,-.73,.398,2.61,.503,0xe8d7bd);box(X,2.66,-.73,3.5,.228,.674,0xe7d6ba);
    for(let k=0;k<8;k++)box(X+s*(k+.5)*.426,1.44,-.73,.146,2.6,.193,0xb74926,K.wood);
    box(X+s*1.85,.263,-.73,3.72,.52,.562,0xb5aaa1,K.stone);
    for(let u of [-1,1])box(X+s*1.81,2.937,-.73+u*.447,3.63,.18,1.11,0xd18239,K.roof,0,u*.34)
   }
   solid(s*18.54,-.73,21,.53);light(23.38*s,5.2);
  }
  // A low side stone bears the current school name. Keep its full width clear of planting and lamps.
  at(15.28,.048,1.38,()=>{
   box(0,1.57,0,11.51,2.87,1.15,0x75594d,K.stone);box(0,3.061,0,11.78,.217,1.327,0xe6c296,K.stone);
   sign('汕头市金山中学',0,1.87,.631,.977,1.439,0xffda72);
   flowering(0,.94,11.48,1.01,0xf46a58);solid(0,0,11.61,1.37)
  })
 });
 for(let [za,zb] of [[82,64],[64,-6],[-6,-15]]){
  ramp(gate,za,zb,10.4,uphill(za)+.111,uphill(zb)+.111);
  for(let s of [-1,1]){
   ramp(gate+s*5.11,za,zb,.218,uphill(za)+.154,uphill(zb)+.154,0xe1d5b7,K.stone);
   ramp(gate+s*6.71,za,zb,2.77,uphill(za)+.131,uphill(zb)+.131,0xd2c4a9,K.tile)
  }
 }
 for(let j=0;j<23;j++){let z=80-4.09*j;ramp(gate,z,z-2.23,.149,uphill(z)+.133,uphill(z-2.23)+.133,0xe0b450,0)}
 group(gate-10.86,B,70.83,-.13,()=>{
  // Read right-to-left, as on the historical stone.
  item('orb',0,1.53,0,3.41,2.1,1.987,0x735454,0,.053,.041,-.06);
  for(let j=0;j<4;j++){
   let x=(j-1.5)*1.033,z=Math.sqrt(1-(x/3.41)**2-((2.21-1.53)/2.1)**2)*1.987;
   item(glyph([...'中金東廣'][j]),x,2.21,z+.269,.708,.734,.038,0xf6cc5e,K.gold,x*.18,-.305,-.038)
  }
  flowering(0,2.27,7.79,1.23,0x83a038);solid(0,0,6.44,3.43);
  for(let j of [-1,1])ball(j*3.48,1.03,.06,1.16,1.32,1.22,0x675149,K.stone);
  ao(0,0,7.84,4.73,.76,1.22)
 });
 zone='03 · 棕榈大道与榕荫';
 for(let j=0;j<14;j++){
  let z=75.9-j*6.09,x=gate+9.03,y=land(x,z);
  at(x,y,z,()=>{palm(0,0,R(10.3,13.8),R(3,4.3));if(j%2===1)light(-1.41,-1.34,3.64)});
  if(j>2&&j%2===1)hillside(gate-10.36,z,R(7.8,10.4),false);
  if(j%2===0)at(gate-7.75,y,z,()=>light(0,0,3.29));
 }
 for(let s of [-1,1]){at(gate+s*24.95,B,71,()=>oldTree(0,0,13.36));hillside(gate+s*27,49,13.4,false)}
 for(let i=0;i<8;i++){let z=59.8-i*8.52;for(let s of [-1,1])at(gate+s*14.17,uphill(z),z,()=>flowering(0,0,2.73,5.85,i%2?0xeb7d78:0xf5c459))}
 zone='04 · 第三教学楼';
 function plat(x,z,w,d,y,minY=B-.6,hue=0xe4dfcf){
  box(x,(y+minY)/2,z,w,y-minY,d,0xa09a8c,K.stone);
  box(x,y-.068,z,w+.23,.166,d+.2,hue,K.tile);floor(x,z,w+.29,d+.29,y+.061)
 }
 plat(gate,-49.4,79,44.3,high,terrace-.5,0xd2cbb8);
 function steps(x,z,w,n,t,bottom,top){
  let h=(top-bottom)/n;
  for(let j=0;j<n;j++){
   box(x,bottom+(j+1)*h*.5,z-t*(j+.5),w,(j+1)*h,t+.004,j%2?0xbcb4a7:0xc5bbab,K.stone);
   box(x,bottom+(j+1)*h-.012,z-t*j-.015,w,.036,.046,0xe3d6b8)
  }
  for(let s of [-1,1]){
   let X=x+s*(w*.5+.08);
   for(let j=0;j<=n;j+=3){
    let Z=z-j*t,Y=bottom+h*j;
    cyl(X,Y+.572,Z,.064,1.144,rail,8)
   }
   for(let j=0;j<3;j++)rod([X,bottom+.47+.32*j,z],[X,top+.47+.32*j,z-t*n],.058,0x939ea4);
   solid(X,z-n*t/2,.15,n*t,0,bottom,top+1.11);
   for(let j=0;j<n;j++){
    let Y=bottom+h*(j+.5);box(X+s*.61,(Y+bottom)/2+.055,z-(j+.5)*t,1.11,Y-bottom+.188,t+.022,0xa59981,K.stone);
    ball(X+s*.64,Y+.19,z-(j+.5)*t,.678,.357,.495,0x50803d,K.leaf,'bud')
   }
  }
  floor(x,z-n*t/2,w,n*t+.21,(bottom+top)/2+.122,(bottom-top)/2)
 }
 steps(gate,-6.13,10.6,54,.392,terrace,high);
 paving(gate,-5.349,42,1.636,terrace+.105);
 at(gate,high,-32.65,()=>{
  // A shallow concave teaching block assembled from short tangent bays.
  const R0=32.5,n=9,L=4,H=4.07;
  for(let i=0;i<n;i++){
   let t=(i-(n-1)*.5)*.157,r=R0;
   group(r*sin(t),0,r*(1-cos(t))-30.5,-t,()=>{
    box(0,L*H*.5,0,5.53,L*H,10.65,0xf0e9da);solid(0,0,5.58,10.6,0,0,L*H);
    for(let j=0;j<L;j++){
     const y=j*H;
     fen(0,y+1.97,5.38,4.53,2.28,0x506672);
     box(0,y+.119,6.18,5.36,.279,2.76,concrete,K.stone);
     box(0,y+.282,7.58,5.44,.634,.275,pearl);
     if(j)for(let m of [1,1.28])box(0,y+m,7.59,5.323,.071,.089,rail);
     box(0,y+H-.22,7.57,5.45,.43,.34,0xeeeae1);
     box(-2.026,y+H/2,7.09,.325,H,.519,pearl);
     box(0,y+H-.402,6.31,2.11,.117,.149,0xfceac2,K.lamp)
    }
    box(0,L*H+.12,.98,6.22,.612,14.82,0xf6f3e4);
    box(0,L*H+.542,.96,6.07,.398,14.53,0xabafa9,K.roof);
    box(0,L*H+1,8.02,5.77,.691,.39,white);ao(0,0,5.51,11.17,.55,1.62)
   })
  }
  for(let s of [-1,1]){
   let x=s*22.02;
   wing(x,-12.89,27.5,11.72,4,-s*PI/2,{pitch:H,accent:0x9c9889,bay:4.2});
   box(x,8.97,.391,11.98,17.93,1.78,0xe7e4da,K.tile);
   for(let u of [-1,1]){
    box(x+u*4.335,8.36,1.28,2.352,16.71,.218,0xadaea8,K.stone);
    for(let j=0;j<33;j++)box(x+u*4.335,.71+j*.467,1.43,2.425,.166,.151,0xf1ede3)
   }
   box(x,17.118,1.19,12.41,.31,.694,concrete);box(x,18.18,.18,12.49,.647,3.1,white);
   solid(x,0,11.78,2.48,0,0,18.43);
   pine(s*14.49,-2.46,9.167);flowering(s*10.8,1.67,8,2.08,0xdc6249);
   for(let j=-3;j<=2;j++)light(s*9.57,-10.61+j*3.81,2.69);
   for(let u of [-1,1])box(x+u*4.22,18.859,-.82,.193,1.24,.23,metal)
  }
  // Two stainless-steel ribbons spiral around a slim vertical element.
  cyl(0,.297,-4.91,3.77,.567,0xa29a88,48,K.stone);
  cyl(0,.607,-4.91,3.36,.173,0x97766c,48,K.stone);
  for(let l=0;l<2;l++){
   let p=[],ix=[];
   for(let j=0;j<51;j++){
    const t=j/50,a=t*PI*1.158+l*PI,r=(1-t)*2.04+.22,dx=sin(a)*r,dz=cos(a)*r;
    for(let s of [-1,1])p.push([dx+s*(.49-.4*t)+t*.62,.66+t*(l?7.43:9.99),-4.91+dz+s*t*.17]);
    if(j){let a=j*2;ix.push(a-2,a,a-1,a-1,a,a+1)}
   }
   shape(p,ix,0xf1f4f2)
  }
  solid(0,-4.91,6.25,6.26,0,0,.82);lamp(0,1.18,-2.61,1.52);
  for(let s of [-1,1]){railRun(20.56*s,0,5,27.6);light(s*6.3,4.21,3)}
 });
 for(let s of [-1,1]){
  for(let j=0;j<5;j++){
   let z=-8-j*4.23;
   at(gate+s*8.29,terrace+j*1.98,z,()=>{
    cyl(0,2.21,0,.078,4.48,rail,8);
    shape([[0,4.31,0],[1.33*s,3.68,.22],[0,3.006,0]],[0,1,2],[0xd23722,0xe8b82c,0x28867e,0xff9630,0x278988][j]);
   })
  }
 }
 for(let s of [-1,1]){at(gate+s*13.04,terrace,-21,()=>pine(0,0,10.34));at(gate+s*17.99,terrace,-12,()=>pine(0,0,8.9))}

 zone='05 · 饶园与守素亭';
 function plume(x,z,y,side=1){ // shallow garden eaves on six slender columns
  group(x,y,z,0,()=>{
   cyl(0,.33,0,5.73,.65,0xa19788,48,K.stone);cyl(0,.668,0,5.8,.132,0xd5cbb9,48,K.tile);
   floor(0,0,8.6,8.6,.748);
   for(let j=0;j<6;j++){
    let a=tau*(j+.5)/6,X=2.96*sin(a),Z=2.96*cos(a);
    cyl(X,2.653,Z,.217,4,pearl,12);cyl(X,.894,Z,.324,.49,ivory,12);
    box(X,4.317,Z,.81,.39,.696,0xe2d8bf,K.stone,a);
    rod([X,3.756,Z],[X*1.33,4.63,Z*1.33],.125,pearl);solid(X,Z,.438,.438);
    let A=tau*(j+1.5)/6;
    beam([X,4.482,Z],[2.96*sin(A),4.482,2.96*cos(A)],.34,.33,pearl,K.wood);
    let p=[],ix=[];
    for(let u=0;u<=12;u++){
     let t=u/12,cx=mix(sin(a),sin(A),t),cz=mix(cos(a),cos(A),t);
     for(let h=0;h<=8;h++){
      let k=h/8,dist=4.34*(1-k)+.046;
      p.push([dist*cx,4.72+.572*k+1.671*k*k+.664*pow(abs(2*t-1),4)*pow(1-k,3),dist*cz]);
      let n=p.length-1;
      if(h&&u)ix.push(n-10,n-1,n,n-10,n,n-9);
      if(u&&!h){
       let e=p[n-9],g=p[n];
       beam(e,g,.158,.145,0x9c3e25,K.roof);
       beam([e[0],e[1]-.22,e[2]],[g[0],g[1]-.22,g[2]],.276,.31,pearl)
      }
      if(h&&u%3===0)rod(p[n-1],p[n],u?.058:.107,0xb74927,K.roof,5)
     }
    }
    shape(p,ix,0xc9603c,K.roof);
    rod([4.35*sin(a),5.32,4.35*cos(a)],[4.65*sin(a),5.897,4.65*cos(a)],.115,0xa43b28)
   }
   cyl(0,7.26,0,.174,.848,0xb74d2b,12);ball(0,7.81,0,.22,.263,.218,0x924638);plaque('守素亭',0,4.04,2.76,.594,0x473726);
   for(let j=0;j<44;j++){
    let a=tau*j/44,b=a+tau/44;if(j<4||j>=40)continue;
    rod([5.5*sin(a),.72,5.5*cos(a)],[5.5*sin(a),1.825,5.5*cos(a)],.05,dark);
    for(let h of [.89,1.47,1.74])rod([5.5*sin(a),h,5.5*cos(a)],[5.5*sin(b),h,5.5*cos(b)],.051,metal);
   }
   for(let j=0;j<4;j++){box(0,.105+j*.159,5.88-j*.38,3.6,.17+j*.14,.43,0xd7cfc4,K.stone);floor(0,5.88-j*.38,3.6,.44,.224+j*.161)}
   lamp(0,4.06,0,1.6);ao(0,0,6.32,5.56,.54,1.51);
  })
 }
 plat(-84,32,22,29,10.15,2.6,0xacb294);
 plume(-84,29,10.15);at(-92,10.1,26,()=>oldTree(0,0,15));
 for(let s of [-1,1])at(-84+s*9.19,10.09,40,()=>pine(0,0,9.74));
 steps(-84,51.043,3.8,34,.269,uphill(51),10.15);
 // The garden uses an abstract carved scroll, with no portrait or likeness.
 plat(11,-65,42,43,terrace+.5,12.23,0xd7d0c3);
 at(11,terrace+.5,-65,()=>{
  cyl(0,5.22,-8,8.6,10.42,pearl,48,K.tile);cyl(0,2.03,-8,8.71,1.493,0x406268,48,K.window);
  cyl(0,10.61,-8,8.89,.37,pearl,48);solid(0,-8,14.3,14.68);
  box(0,.766,6.64,7.6,1.4,3.96,0xab9e87,K.stone);
  for(let j=0;j<4;j++){
   for(let s of [-1,1])box(s*1.414,1.91+j*.126,6.69,2.91,.173,3.262,pearl,K.stone,0,-.286,s*.199)
  }
  for(let s of [-1,1]){cyl(s*7.9,.27,6.6,.88,.5,basalt,24);pine(s*8.3,4.44,7.4,false,0xec92ab);light(s*5.58,10.95)}
  box(0,1.191,12.87,11.3,2.396,.949,0x847969,K.stone);solid(0,12.87,11.37,1.11);sign('饶园',0,1.584,13.41,1.14,2.35,0xefbf64);
  solid(0,6.65,7.61,4.22);flowering(0,14.08,11.47,.93,0xefa0bd);
  oldTree(13,-7,15);bench(-12,12,PI/2);
 });
 zone='06 · 人行天梯';
 // A second, much narrower stair with dark iron rails on the rocky slope.
 plat(111,-91,30,55,26.201,12.7,0x9baf7b);
 steps(109,-28.757,4.4,72,.487,terrace,26.201);
 for(let j=0;j<18;j++){
  let z=-30-j*1.932,h=uphill(z)+j*.712;
  for(let s of [-1,1])at(109+s*5.619,h,z,()=>{
   ball(0,.51,0,R(1.479,3.1),R(1.212,2.965),R(1.632,2.711),0x9ca098,K.stone,'bud');
   ball(-s*1.89,.96,.71,R(.5,1.31),R(.6,1.875),1.354,0x787e74,K.stone);
   if(j%3===0)pine(s*1.3,0,10.4,true)
  })
 }
 at(111,26.31,-91,()=>{for(let j=0;j<4;j++){pine(9,-16+j*10,11.26);bench(-8,-16+j*10,PI/2)}railRun(11.6,0,0,43.4,PI/2,.98,true);light(10.01,18);light(10.01,-18)});
 zone='07 · 圆弧图书馆';
 // Curved reading bays, glazing, tall columns and rows of warm reading lamps.
 plat(-13,39,42,43,9.07,B-.21,0xd9cdbd);
 at(-13,9.07,37,()=>{
  let r=13.93;
  cyl(0,6.76,0,r-.46,13.43,0xe7e4da,48,K.tile);
  solid(0,0,22.2,22.2);
  for(let i=0;i<3;i++){
   let y=i*4.42;
   cyl(0,4.14+y,0,r+.63,.783,0xe1e3d7,48);
   cyl(0,.55+y,0,r+.34,1.036,0xe4e3d2,48,K.tile);
   for(let j=0;j<36;j++){
    let a=tau*j/36;
    group(sin(a)*r,y,cos(a)*r,a,()=>{
     let lit=j%9!==2;
     box(0,2.413,0,2.533,2.889,.133,0x407980,lit?K.lit:K.window);
     box(1.22,2.42,.159,.089,2.991,.135,0xd3ded4);
     box(0,3.412,.143,2.47,.086,.125,0xb7c8c7);
     if(j%3===0){cyl(0,2.222,.367,.162,4.44,pearl,12);if(!i)solid(0,.37,.354,.38)}
     if(j%3!==1)box(.47,3.451,.236,1.22,.047,.046,0xffefc6,K.lamp)
    })
   }
  }
  cyl(0,13.715,0,14.98,.651,0xf0eddf,48);cyl(0,14.102,0,14.39,.197,0x80a098,48,K.roof);
  cyl(0,15.341,0,7.778,2.388,pearl,48);cyl(0,15.983,0,7.83,1.391,glass,48,K.window);
  cyl(0,16.82,0,8.381,.312,pearl,48);cyl(0,17.207,0,7.68,.391,0x8e978b,48,K.roof);
  box(0,2.555,14.759,7.54,5.14,2.79,0xeeeae2,K.stone);
  box(0,1.887,16.209,5.6,3.76,.15,0x365d5b,K.window);solid(0,14.24,7.54,4.1);
  box(0,4.731,16.07,9.021,1.377,.778,0x675545,K.wood);sign('图书馆',0,4.734,16.52,.91,1.27,0xffdf92);
  for(let s of [-1,1]){light(s*5.796,16.79,3.29);palm(s*11.6,14.881,9.613);flowering(s*11.4,17.16,8.7,1.92,0xe67545)}
  for(let j=0;j<5;j++)bench(16.83,-13.7+j*6.24,-PI/2)
 });
 steps(-13,73.23,7.36,42,.317,B+.13,9.07);
 zone='08 · 天象厅与实验楼';
 at(30,terrace,-112,()=>{
  wing(-2,-21,53,12.2,5,0,{accent:0x77959e,paint:0xdee5e1,bay:4.53});
  wing(-20,-.35,31,9.84,5,PI/2,{accent:0x758e95,paint:0xd3dad7});
  paving(2,5,31,34,.116,0xb2b8b1);
  const r=7.971,centreY=3.66,N=20,rings=8;
  cyl(2,1.918,2,7.785,3.7,0xb7c2c1,48,K.tile);
  cyl(2,3.689,2,8.157,.234,0xd4ddd9,48);cyl(2,3.821,2,8.021,.075,metal,48);
  for(let i=0;i<16;i++){
   let a=i*tau/16;solid(2+sin(a)*6.44,2+cos(a)*6.44,3.52,2.43,a)
  }
  const point=(j,i)=>{
   let h=j/rings*PI/2,v=(i+(j%2)*.5)*tau/N,d=Math.max(.018,r*cos(h));
   return [2+d*sin(v),centreY+r*sin(h),2+d*cos(v)]
  };
  // Alternating triangular glazing and meridian ribs.
  for(let j=0;j<rings;j++)for(let i=0;i<N;i++){
   let a=point(j,i),b=point(j,i+1),c=point(j+1,i),d=point(j+1,i+1);
   let pair=j%2?[[a,b,d],[d,c,a]]:[[a,b,c],[b,c,d]];
   for(let t of pair)shape(t,[0,1,2],col(0x66839c,R(.84,1.17)),K.window);
   for(let [u,v] of [[a,b],[a,c],j%2?[a,d]:[c,b]])rod(u,v,.055,0x283947,0,5)
  }
  box(2,1.423,9.739,2.248,2.524,.247,0x254047,K.window);
  box(2,3.02,9.881,3.03,.674,.223,0xe0ddd4,K.stone);sign('天象厅',2,3,10.036,.458,.617,0x514331,false,K.stone);
  for(let s of [-1,1]){flowering(2+s*6.43,10.3,6.72,1.92,0xe4b453);light(2+s*4.33,11.985,2.87)}
  lamp(2,3.47,10.15,1.27)
 });
 zone='09 · 小礐石校区与球馆';
 at(82,terrace,-162,()=>{
  // Elliptical roof and continuous white ribbon façades.
  const W=20.1,D=27.46;
  for(let j=0;j<3;j++){
   item('c48',0,2.56+j*4.94,0,W,4.94,D,0x4a706e,K.window);
   for(let n=0;n<3;n++)item('c48',0,.27+j*4.94+n*.54,0,W+.45,.42,D+.45,0xedefe5)
  }
  for(let n=0;n<2;n++)item('c48',0,14.75+n*.47,0,W+.85,.38,D+.85,pearl);
  item('orb',0,15.07,0,W,4.21,D,0xc6d9d8,K.roof);
  for(let i=0;i<28;i++){
   let a=i*tau/28;solid((W-1)*sin(a),(D-1)*cos(a),6.14,2.453,a);
   if(i%4===0)lamp((W+.49)*sin(a),2.82,(D+.49)*cos(a),.65)
  }
  for(let u of [-1,1]){box(u*5.98,5.77,D+.68,1.926,11.52,4.33,pearl);solid(u*5.98,D+.68,1.826,4.31)}
  box(0,11.775,D+.71,14.12,1.51,4.675,pearl);box(0,2.13,D+.17,10.03,4.28,1.446,0x3e6168,K.window);
  for(let i=-4;i<=4;i++)box(i*1.077,2.18,D+.958,.09,4.24,.102,ivory);
 });
 at(-3,terrace,-177,()=>{
  for(let s of [-1,1]){
   wing(0,s*22.2,55,11.88,4,s===1?0:PI,{accent:0x839698});
   wing(s*22.13,0,32.76,10.55,4,-s*PI/2,{accent:0x73858f})
  }
  court(43.88,1.45);court(45.92,50.47)
 });
 zone='10 · 教学区与校园广场';
 at(0,terrace,0,()=>{
  wing(61,-13,55,11.43,5,0,{accent:0x967456,bay:4.797,open:false});
  wing(68,-84,42,11.61,5,-.09,{open:true,accent:0x996c51});
  wing(88,-57,35.19,12.36,4,-PI/2,{accent:0x889899});
  wing(-69,-101,50.88,11.52,5,.148,{open:true,tower:true,accent:0xc97042});
  paving(12,-20,41.64,24.11,.105);
  at(11.91,0,-21.42,()=>{
   cyl(0,.252,0,5.56,.441,0xbda78d,48);cyl(0,.528,0,5.038,.312,0xbd7165,48);
   for(let [x,sz] of [[-2.1,.84],[-.125,1.4],[2.625,1.045]])ball(x,sz+.661,0,sz,sz,sz,0xb6cdd6,K.window,'orb');
   for(let i=0;i<28;i++){let a=i*tau/28;ball(4.21*sin(a),.857,4.21*cos(a),.617,.48,.59,i%3?0xe5583f:0x509253,K.leaf,'bud')}
   solid(0,0,9.67,9.67)
  });
  for(let s of [-1,1]){
   for(let j=0;j<4;j++)pine(18+j*6.98,-32+s*2.04,R(5.86,8.73),true);
   oldTree(66+s*8.11,-39,11.816)
  }
  court(53,-54);court(69.23,-110);
 });
 for(let [x,z,h,n] of [[32,24,11.04,5],[83,25,11.1,6],[104,68,6.311,5],[70,100,2.04,4]]){
  plat(x,z,44,22.77,h,.9);
  at(x,h,z,()=>wing(0,-2,40.16,11.91,n,0,{bay:4.979,accent:0x8b6c57,tower:true}))
 }
 for(let i=0;i<3;i++){
  let x=19+i*19.37;
  plat(x,65,19.18,34.62,5.012,1.03);at(x,5.012,65,()=>court(0,0))
 }
 steps(38.37,88.89,4.32,21,.318,B+.11,5.084);
 zone='11 · 四百米运动场';
 athletics();

 // Distinct low grandstand with three tensioned canopies, as seen from the pitch.
 group(-29,B,209,PI/4,()=>{
  floor(0,0,98,185,.254);
  group(-50,0,0,PI/2,()=>{
   box(0,.49,0,36.7,.96,9.44,0xdedbd0,K.stone);solid(0,0,36.68,9.42);
   for(let j=0;j<8;j++){
    let z=3.27-j*.962,y=1.08+j*.445;
    box(0,y-.324,z,33.68,.642,1.086,0x2d5c50);
    for(let colN=0;colN<43;colN++){
     let x=(colN-21)*.746;
     if(colN===13||colN===29)continue;
     box(x,y+.083,z,.588,.161,.561,0xf4b52b);box(x,y+.354,z-.232,.587,.48,.081,0xffcd3a,0,0,-.194)
    }
   }
   for(let s of [-1,1]){
    box(s*17.952,2.628,0,2.25,4.77,10.9,0xf5efe4);box(s*20.55,2.916,-.44,4.685,5.45,9.57,0xf4efe5);
    box(s*20.542,5.83,-.44,5.37,.313,10.15,pearl);box(s*20.53,2.56,4.38,2.94,3.77,.166,slate,K.window);
    solid(s*20.55,0,4.74,10.21)
   }
   for(let j=0;j<4;j++){
    let x=(j-1.5)*11.47;
    rod([x,3.61,-4.613],[x,12.882,-4.613],.164,pearl);
    rod([x,12.881,-4.613],[x,9.014,5.681],.084,white);
    rod([x,6.719,-4.613],[x,8.622,5.716],.097,white);
    lamp(x,8.66,4.68,1.32)
   }
   for(let j=0;j<3;j++){
    let x=(j-1)*11.47,p=[],ix=[];
    for(let u=0;u<=18;u++)for(let v=0;v<=18;v++){
     let X=u/9-1,Z=v/9-1,y=8.982+3.61*(1-pow(abs(X)+abs(Z)-abs(X*Z),.807));
     p.push([x+X*5.735,y,.52+Z*5.29]);
     if(u&&v){let a=p.length-1;ix.push(a-20,a-1,a,a-20,a,a-19)}
    }
    shape(p,ix,0xfffae6);cyl(x,12.634,.52,.093,.45,white);
    for(let k=0;k<7;k++){
     let X=x+(k/7-.5)*11.469;
     for(let s of [-1,1])rod([X,8.964,5.832],[X+.826,8.341,5.832+s*.018],.063,pearl);
     rod([X+.826,8.348,5.832],[X+1.64,8.964,5.832],.06,pearl)
    }
   }
   box(0,8.927,5.855,34.8,.164,.241,pearl);box(0,8.287,5.855,34.8,.124,.137,pearl);
   box(0,1.67,4.78,20.166,1.37,.221,0xb93422,K.brick);sign('汕头市金山中学',0,1.636,4.954,.747,1.65,0xffdf83);
   for(let s of [-1,1])for(let i=0;i<5;i++)lamp(s*(2.3+i*2.82),2.108,4.902,.73)
  })
 });
 zone='12 · 林荫道与校园小径';
 for(let [x,z,Z,w] of [[-37,91,64,5.41],[-37,64,-6,5.44],[-13,-7,-193,6.473],[113,87,64,4.87],[117,64,-2,4.87],[2,60,-6,3.9]]){
  ramp(x,z,Z,w,uphill(z)+.133,uphill(Z)+.133,0x9c9a8e,K.road)
 }
 for(let [x,X,z,w] of [[-91,112,89,8.22],[-91,99,109,5.51],[-31,133,-124,4.42],[-20,136,-17,5.02],[-92,120,-196,4.962],[-20,117,-6.25,3.58]]){
  paving((x+X)/2,z,X-x,w,uphill(z)+.145,0xbab1a1)
 }
 for(let i=0;i<16;i++){
  let x=-84+i*11.99;
  for(let z of [96,114])if(!(x>-66&&x<-22)&&!(x>30&&x<49))hillside(x,z,R(6.361,10.451),i%4!==0,i%5===1?0xe59091:0);
  if(x<-69||x>-19)at(x,B,110.91,()=>light(0,0))
 }
 at(-57,B,119,()=>{
  box(0,.238,0,10.04,.141,22.27,0x9d998d,K.road);
  for(let s of [-1,1]){
   box(s*5.19,.33,0,.35,.189,22.273,0xf2ddc2,K.stone);
   box(s*11.21,.279,0,11.41,.162,22.27,0x669356,K.lawn);
   for(let i=0;i<5;i++){
    box(s*4.74,.32,i*4.1-9,.121,.018,4.08,ivory);
    if(s===-1)box(0,.32,i*4.1-9,.11,.018,1.963,0xf6cc55)
   }
  }
 });
 for(let i=0;i<19;i++){
  let x=-92+i*11.04;
  if(x>=-74&&x<=-21)continue;
  hillside(x,113.3,R(6.8,11.2),false);
 }
 for(let x of [-76,-35])at(x,B,102,()=>{flowering(0,0,4.87,9.76,0xec6d74);palm(.1,-.52,7.839)});
 for(let i=0;i<12;i++)hillside(-33.7+R(-1.24,1.38),-67+i*9.22,R(7.1,10.89),i%3!==0);
 for(let i=0;i<18;i++){
  let z=-178+i*13.13;
  if(z>=-105&&z<=-35)continue;
  hillside(8.319,z,R(5.29,8.33),i%2!==0)
 }
 for(let i=0;i<9;i++)hillside(42+9.23*i,-8.1,R(7.07,10.84),i%3!==0);
 for(let j=0;j<6;j++){
  hillside(63.82,19+j*10.89,R(6.84,10.32),false);
  hillside(126.07,11+j*9.67,R(7.01,12.19),true)
 }
 at(-84,terrace,-86,()=>oldTree(0,0,12.6));
 at(-24,terrace,-147,()=>oldTree(0,0,12.4));
 at(4,terrace,-107.1,()=>oldTree(0,0,10.2));
 const clusters=[[-84,-142,49,52],[-73,-181,28,24],[-25,-95,17,21],[30,-33,16,14],[117,-158,13,81],[121,8,13,51],[121,80,16,27],[7,95,14,8],[-86,9,13,21],[-15,5,27,5],[74,58,9,26],[89,-21,22,8],[55,-101,9,19],[27,-189,14,16]];
 for(let [x,z,w,d] of clusters)for(let j=0;j<w*d*.038;j++)hillside(x+R(-.5,.5)*w,z+R(-.5,.5)*d,R(6.11,12.96),true);
 for(let i=-9;i<9;i++){hillside(130.2,-29+14.65*i,R(7,12));hillside(-100.41,-46+13.7*i,R(6.86,12.56))}
 // Rock outcrops and a denser fringe at the foot of the hill.
 for(let j=0;j<315;j++){
  let a=R(-1.91,1.94),x=-29-81*cos(a)-24*sin(a),z=209+91*sin(a)+27*cos(a);
  if(pitchDistance(x,z)>63&&z>123&&lakeDepth(x,z)>1.41)hillside(x+R(-5,5),z+R(-4,4),R(4.1,11.49),true)
 }
 for(let j=0;j<51;j++)hillside(R(-112,13),R(-219,-210),R(4.7,8.15),true);
 for(let j=0;j<105;j++){
  let x=R(-96,-43),z=R(234,287);
  if(pitchDistance(x,z)>61)hillside(x,z,R(7.21,14.56),true)
 }
 for(let j=0;j<340;j++){
  let x=R(142,230),z=R(-221,216);
  hillside(x,z,R(8.1,15.88),true)
 }
 // A bay-facing path and granite look-out.
 at(71,terrace,-203,()=>{
  paving(0,0,77.98,12.49,.109,0xbeb8aa);
  railRun(0,0,-5.11,75.31,0,1.08,true);
  for(let i=-3;i<=3;i++){
   light(11.94*i,-4.48,3.52);bench(11.92*i-4.86,-1.22,PI);
   if(i<-1||i>1)pine(11.97*i,6.7,8.56)
  }
 });
 zone='13 · 礐石湾与渡船';
 // Olive, silver and pale blue boats across the water.
 for(let i=0;i<9;i++){
  let x=-218+i*61.8,z=-345+sin(i*1.37)*44;
  group(x,.209,z,1.17+i*.12,()=>{
   box(0,.831,0,5.46,1.62,18.138,0x305365,K.wood);
   box(0,1.652,0,5.587,.258,18.478,0xf2dcc4);
   box(0,2.627,-.689,4.518,1.899,10.791,0xf6f2de);
   box(0,2.904,-.692,4.573,.668,10.86,0x355259,K.window);
   box(0,3.742,-.689,4.917,.312,11.642,i%2?0x896446:0x526877);
   cyl(0,4.821,-2.3,.099,2.98,0xf4dca3);
   for(let n of [-1,1])seg(n*2,6,n*8,26,.317,.093,.102,0x93b7b3,K.pond)
  })
 }
 // A sliver of harbour and a skyline across the water. No borrowed map pixels.
 for(let j=-2;j<3;j++){
  let x=74+j*132,z=-484+sin(j*1.19)*25;
  group(x,0,z,-.86+j*.24,()=>{
   box(0,1.12,0,7.29,2.6,23.45,0x235d71,K.wood);box(0,2.621,0,7.88,.439,24.51,pearl);
   box(0,4,1.03,6.64,2.54,15.62,pearl);box(0,4.481,1.03,6.75,1.32,15.84,0x48606b,K.window);
   box(0,5.574,.87,6.991,.349,15.97,white);box(0,6.83,-3.95,4.84,2.27,5.864,0xb55e3d);cyl(0,9,-3.45,.109,5.63,metal);
   lamp(0,11.62,-3.45,1.3)
  })
 }
 box(0,-1.418,-798,1620,3.54,168,0x717771,K.distant);
 for(let k=0;k<139;k++){
  let x=k*10.5-715;
  box(x,3.25,-711,10.46,7.22,7.73,0x8a897b,K.distant);
  ball(x,8.49,-708.91,6.2,4.36,5.88,pick(canopy),K.distant,'bud')
 }
 for(let j=0;j<226;j++){
  let X=R(-779,799),Z=R(-808,-723),h=R(18,69),w=R(11,27),c=pick([0xa3b6bd,0xb8b7ab,0xd5cdbb,0xcfcfc8,0x8babb6]);
  box(X,h/2,Z,w,h,w*.76,c,K.distant);
  for(let i=0;i<9;i++)box(X,h*(.101+i*.107),Z+w*.393,w*.841,h*.05,.68,0x647e82,rnd()<.166?K.lit:K.distant);
  box(X,h+.3,Z,w*1.026,.7,w*.795,0x8d9baa,K.distant);
  if(j%2===0)box(X,h+2.34,Z,w*.632,5.86,w*.49,c,K.distant)
 }
 zone='14 · 湾岸与远山';
 // Left and right banks continue out of the frame. The city-facing axis stays open.
 for(let l=0;l<3;l++){
  let p=[],ix=[];
  for(let j=0;j<=189;j++){
   let a=tau*j/189,co=cos(a),R0=404+165*l+Math.max(0,co)*557;
   let Y=(79+l*38+sin(7*a+.8*l)*22+sin(13*a)*12+R(0,5))*max(.68,1-max(0,co));
   for(let n=0;n<=6;n++){
    let t=n/6,r=R0-107*(1-t);
    p.push([sin(a)*r,Y*t-6+R(-4,4),-co*r]);
    if(n&&j){let k=p.length-1;ix.push(k-8,k-1,k,k-8,k,k-7)}
   }
  }shape(p,ix,[0x51836e,0x608585,0x748fa1][l],K.distant)
 }


 return {geo,batches,blockers,contact,lamps,floors,K,terrainY};
}
