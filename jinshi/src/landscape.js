 // JINSHAN · The old hill on the west bank of the Han River.
 zone='01 · 金山与韩水';
 const leafGrey=0x71835d, ochre=0xd5ae7c, warmRock=0x968879, moss=0x567644;
 const H=.155*37,levels=Array.from({length:6},(_,i)=>.145+i*H);
 const landing=[84,71.272,50.544,28.816,7.088,-13.64],W=[68,63,58,54,51,47];
 box(-125,-1.945,110,499,4.106,427,0x829555,K.lawn);
 box(-15,-.74,-16,1440,1.467,1490,0x3c8988,K.water);
 box(455,.011,0,330,.18,940,0x688452,K.lawn);
 box(-62,.022,-339,725,.17,278,0x798955,K.lawn);
 // Stone revetment, river road and pedestrian embankment.
 box(124,-.844,113,3.2,2.4,434,0x89796a,K.stone);box(-124,-.83,-103,498,2.244,2.21,0x908273,K.stone);
 for(let axis of [0,1]) group(axis?-72:117,0,axis?-96:102,axis?PI/2:0,()=>{
  box(0,.096,0,11.4,.084,391,0x727678,K.road);
  for(let j=-26;j<26;j++)box(0,.151,j*7.44,.163,.024,3.66,ivory);
  for(let s of [-1,1])box(4.83*s,.147,0,.116,.024,390,white);
  for(let i=-12;i<=12;i++){let z=i*15.54;
   pine(-6.51,z,R(5.3,8.3),true);if(i%2===0)light(-6.09,z+2.1,5.6);
   for(let j=0;j<6;j++)box(6.08,.46,z-5.41+j*2.58,.35,.81,.367,0xd0c7b3,K.stone)
  }
  box(6.08,.79,0,.21,.2,389,0xcfc8b7,K.stone);solid(6.08,0,.4,389);
 });
 paving(0,94,118,33);paving(68,105,96,9,.153);paving(-3,71,16,46,.161);
 function retaining(x,z,w,h,d){
  box(x,h*.5,z,w,h,d,0x968e7a,K.stone);box(x,h-.15,z,w+.19,.299,d+.21,0xbcb39c,K.stone);
  box(x,h-.04,z,w,.13,d,leafGrey,K.lawn);floor(x,z,w,d,h+.025)
 }
 for(let i=1;i<=5;i++){
  let front=landing[i],y=levels[i],back=-86+4*i,w=W[i];
  retaining(0,(back+front)*.5,w*2,y,front-back);
  paving(0,front-3.72,w*1.75,7.45,y+.051);
  for(let s of [-1,1]){
   at(s*(w+3)*.5,y,front-.52,()=>{
    if(i!==1)railRun(0,0,0,w-4,0,.937,true);
    else{railRun(s*1.74,0,0,w-8,0,.971,true)}
    for(let j=-2;j<=2;j++){
     let X=j*(w-5)/5;
     if(j!==-s*2||i===1){ball(X,0,.29,1.72,.6,.79,0x467342,K.leaf);if((j+i)%2===0)lamp(X,.74,.54,.57)}
    }
   });
   for(let k=0;k<4;k++)at(s*(w+.36),y-.4,front-R(4,18),()=>ball(0,0,0,R(1.3,2.7),R(1.1,2.31),R(1.15,2.71),pick([moss,leafGrey,0x726e5d]),K.leaf));
  }
 }
 // 185 visible treads with continuous walk surfaces. Each landing breaks at a cross path.
 zone='02 · 青云阶';
 for(let i=0;i<5;i++){
  let dz=.344,start=landing[i+1]+37*dz,end=landing[i+1],y=levels[i];
  floor(0,(start+end)*.5,5.44,start-end+.011,y+H/2+.079,-H/2);
  for(let j=0;j<37;j++){
   let z=start-dz*(j+.5),h=(j+1)*.155;
   box(0,y+h-.104,z,5.46,.208,dz+.004,j%2?0xb5aca0:0xafa698,K.stone);
   box(0,y+h-.024,z+dz*.48,5.44,.034,.053,0xd8cfbf,K.stone)
  }
  for(let s of [-1,1]){
   let x=s*2.782;
   for(let j=0;j<37;j++){
    let t=(j+.5)/37,z=mix(start,end,t);
    box(x,y+(t*H+.87)*.5,z,.4,t*H+.87,dz+.014,0xd7d0c2,K.stone)
   }
   for(let j=0;j<=4;j++){
    let t=j/4,z=mix(start,end,t);
    box(x,y+t*H+.6,z,.5,1.28,.51,0xebe6d6,K.stone);box(x,y+t*H+1.27,z,.59,.144,.58,ivory);
    if(j%4===0){cyl(x,y+t*H+1.43,z,.14,.241,0xffdf96,8,K.lamp);lamp(x,y+t*H+1.5,z,.76)}
   }
   for(let h of [.85,1.04])beam([x,y+h,start],[x,y+H+h,end],.465,.136,h===.85?0xafa593:0xf2e7d3,K.stone);
   solid(x,(start+end)/2,.39,start-end,0,y,y+H+1.25);
   at(s*5.55,y,(start+end)/2,()=>{flowering(0,0,4.4,11,.92>rnd()?0xd9827c:0xf5c462);pine(s*1.84,0,8.44+i*.58)});
   at(s*4.6,y+H,end-2.87,()=>light(0,0,3.22))
  }
 }
 zone='03 · 山门与古榕';
 group(0,0,87,0,()=>{
  for(let s of [-1,1]){
   let x=5.48*s;
   box(x,3.19,0,5.3,6.29,1.86,pearl);solid(x,0,5.26,2.02);
   box(x,1.06,.08,5.53,1.98,2.15,0xdad7cb,K.stone);box(x,.49,.11,5.75,.86,2.24,basalt,K.stone);
   box(x,2.03,.09,5.62,.145,2.27,ivory);
   for(let j of [3.22,7.37]){
    let X=j*s;
    // The inner pilasters stop below the lintel. Only the outside frame rises above it.
    const t=j<4?5.68:7.48,bottom=2.11,centre=(t+bottom)/2;
    box(X,centre,.018,1.19,t-bottom,2.16,white);
    box(X,centre,1.128,1.09,t-bottom-.09,.185,0xd5cfc1,K.stone);
    box(X,centre,1.233,.875,t-bottom-.29,.048,0xf2ecdc);
    if(j<4)box(X,t-.065,.025,1.41,.136,2.62,0xe8e1ce,K.stone);
   }
   for(let j=0;j<3;j++)box(s*7.43,7.93+j*.17,0,2.26-j*.26,.18,2.48-j*.11,pearl,K.stone);
   box(s*7.43,6.58,0,1.626,2.58,2.25,0xefe9db);
   for(let j=0;j<2;j++)box(s*5.218,3.41+j*1.12,1.016,1.36,.67,.116,s===1?0x8d8577:0x253235,K.stone);
   box(s*13.24,2.975,-.16,10.36,5.825,.74,0xeae5da,K.stone);solid(s*13.24,-.16,10.36,.86);
   box(s*13.24,5.91,-.16,10.43,.267,1.03,0xae5f37,K.roof);
   at(s*3.86,.032,1.78,()=>{cyl(0,.472,0,.573,.76,0x675544,12);ball(0,1.25,0,.767,.868,.743,0x5c8a41,K.leaf)})
  }
  box(0,6.89,0,14.45,2.342,2.16,pearl,K.stone);box(0,6.902,1.216,12.61,1.781,.33,0x957b64,K.stone);
  for(let s of [-1,1]){
   box(0,6.902+s*.884,1.354,12.78,.089,.159,0xe9deca,K.stone);
   box(s*6.306,6.902,1.354,.087,1.741,.158,0xe9deca,K.stone)
  }
  for(let s of [-1,1])box(0,6.867+s*1.06,.02,14.98,.226,2.55,0xfaf0dc,K.stone);
  sign('潮州金山中学',0,6.927,1.412,1.18,1.765,0xffd56b);
  box(12.37,3.37,.312,8.08,1.63,.207,0x463e36,K.stone);
  sign('潮州市金山实验学校',12.37,3.38,.466,.678,.844,0xffe2a3);
  for(let j=-2;j<=2;j++){
   let X=j*2.05;rod([X,8,0],[X,10.34,0],.035,rail);shape([[X,10.28,.04],[X-.89,8.11,-.09],[X,8.18,0]],[0,1,2],[0x459b8b,0xeeba36,0xd73927,0xee8743,0x4b9d6a][j+2])
  }
  ao(0,0,17,2.35,.58,2);lamp(0,6.3,1.29,.83)
 });
 for(let s of [-1,1]){
  oldTree(s*18.95,96,13.13);light(s*18.15,89.4);bench(s*17,91,0);
  for(let j=0;j<4;j++)pine(s*(22+j*9),98,R(7.5,11.6));
 }
 zone='04 · 多士向臻与摩崖';
 at(-12,levels[1],56.7,()=>{
  for(let i=0;i<12;i++){let t=i*2.4;ball(3.29*sin(t),R(.7,2.4),1.46*cos(t)-1.64,R(1.32,2.23),R(1.6,3.3),R(1.27,2.43),pick([0x787460,0x695e4f,0x978a74]),K.stone)}
  oldTree(-5.72,-2.02,14);tablet(0,1,4.7,2.73,'多士向臻',-.11);flowering(0,2.25,7,1.22,0xe59e5a);
  light(-4.62,1.9,2.98)
 });
 at(11,levels[3],13.9,()=>{
  ball(0,1.5,-.92,4.34,2.42,2.23,0x9b8c76,K.stone);
  tablet(0,.82,1.72,4.97,'第一山',0,false,0xf5cf72);oldTree(5.12,-3.22,12.1)
 });
 zone='05 · 金山书院';
 at(29,levels[1],59.76,()=>{
  hall(0,0,24.62,10.8,1,0,'金山书院');
  for(let s of [-1,1]){pine(s*15.4,1.81,10.87);light(s*10.9,7.42);flowering(s*7.43,7.45,6.72,1.48,0xe08a81)}
 });
 zone='06 · 科学馆与校史馆';
 at(-27,levels[2],37.27,()=>{
  const W=31,D=9.6;
  box(0,4.76,0,W,9.34,D,0xebd9b9,K.stone);solid(0,0,W,D);ao(0,0,W,D,.77,2.1);
  for(let j=0;j<2;j++)for(let s of [-1,1])group(0,j*4.4,s*4.8,s===1?0:PI,()=>{
   for(let i=-4;i<=4;i++){
    fen(i*3.39,1.715,.096,2,2.62,0x4d635f);
    arched(i*3.39,3.011,.32,1.007,.189,pearl,.189);
    if(s===1){cyl(i*3.39-1.69,2.25,2.16,.248,4.53,pearl,12);box(i*3.39-1.69,.37,2.16,.69,.674,.69,concrete)}
   }
   if(s===1){cyl(15.254,2.25,2.16,.248,4.53,pearl,12);box(0,4.4,1.18,W+.72,.38,2.91,pearl)}
   if(j&&s===1)railRun(0,.035,2.1,W,0,1.07,true)
  });
  roof(0,9.42,1,34.62,14.416,2.29,0xb9673c);
  plaque('校史馆',0,4.576,7.642,.817);
  for(let s of [-1,1]){light(13*s,9);pine(s*18,4,11.32);bench(s*8,9.36,0)}
 });
 zone='07 · 选堂书廊';
 at(0,levels[5],-34,()=>{
  paving(0,0,51,38,.126,0xcec6b9);floor(0,0,51,38,.116);
  for(let s of [-1,1]){
   group(s*11.92,0,-1,s>0?-PI/2:PI/2,()=>{
    box(0,.229,0,29,.31,5.68,0xd7d2c5,K.stone);floor(0,0,29,5.68,.39);
    for(let j=-4;j<=4;j++){
     let X=j*3.44;
     for(let v of [-1,1]){
      cyl(X,2.376,v*2.24,.23,4.17,pearl,12);cyl(X,.51,v*2.24,.355,.445,0x84807b,12);
      for(let q=0;q<3;q++)box(X,3.881+.199*q,v*2.24,.62+.416*q,.193,.52+.319*q,pearl,K.stone);
      solid(X,v*2.24,.46,.46)
     }
     if(j<4){
      let x=X+1.72;
      box(x,2.02,-2.01,1.61,3.355,.57,0xb6b0a2,K.stone);
      box(x,2.06,-1.707,1.322,3.045,.086,0x363833,K.stone);
      // A small selection of inscriptions repeated as decorative reliefs.
      let pair=[['一杯酬皓月','览物起长谣'],['金山毓灵秀','时代造英才'],['勤奋活泼','求实向上'],['多士向臻','南方精华']][(j+4)%4];
      sign(pair[0],x+.222,2.214,-1.652,.246,.48,0xbdb499,true,K.stone);
      sign(pair[1],x-.215,1.92,-1.652,.246,.48,0xbdb499,true,K.stone);
      box(x-.385,.758,-1.639,.14,.166,.033,0xbd4826,K.brick);
      solid(x,-2.01,1.61,.67);
     }
    }
    box(0,4.56,0,29,.4,5.62,pearl);roof(0,4.95,0,30.14,6.98,1.31,0xb66339);
    for(let j=-3;j<=3;j+=2){box(j*3.441,4.285,0,2.064,.141,.17,0xffe3ad,K.lamp);lamp(j*3.441,4.19,0,1)}
   });
   box(s*4.92,2.76,14.62,.86,5.31,.88,pearl,K.stone);solid(s*4.92,14.62,.8,.8);
   sign(s>0?'一杯酬皓月':'览物起长谣',s*4.92,2.59,15.09,.499,.816,0x49433a,true,K.stone);
   oldTree(s*19.79,-5.1,13.5);flowering(s*6.45,-1.06,3.17,20.76,0xe5b263);
   for(let j=-1;j<=1;j++)bench(s*4.17,j*7,-PI/2*s);
  }
  box(0,5.52,14.62,12.28,.947,.98,pearl,K.stone);plaque('选堂书廊',0,5.52,15.14,.85,0x54362b);
  roof(0,6.17,14.62,13.7,3.46,1.13,0x9e5232);
  hall(0,-18,18.45,7.85,1,0,'',0xbb6c37,true);
  for(let j=-2;j<=2;j++)pine(j*9,-26,R(9.7,13.1));
  tablet(0,-13.33,1.61,5.49,'南方精华',0,false);
  light(-4.26,11.3);light(4.26,11.3)
 });
 zone='08 · 教学楼与连廊';
 at(-38,levels[1],59.2,()=>wing(0,0,31.3,10.9,3,0,{tower:true}));
 at(28,levels[2],37.69,()=>wing(0,0,39,10.86,3,0,{open:true,accent:0x997651}));
 at(-30,levels[3],14.9,()=>wing(0,0,33,10.18,3,0,{open:true,accent:0x976745}));
 at(29,levels[3],15,()=>{hall(0,0,17.6,8.3,1,0,'',0x9b542c);pine(-12,2,12.1);pine(11,-.67,11.26)});
 at(-27,levels[4],-6.14,()=>{hall(0,0,25.37,9.07,1,0,'',0xad502d);pine(-15,4,10);oldTree(13,-1,12.2)});
 at(28,levels[4],-6,()=>{oldTree(-11,-1,15.4);pine(0,0,14.5);pine(10,1,11.4)});
 wing(63,11,30.57,11,4,PI/2,{open:true,accent:0xa33f28,tower:true});
 wing(40.2,81.78,37.37,11.14,4,0,{open:true,accent:0xaf5635,tower:true});
 wing(-37.12,80.93,31.23,10.41,3,0,{accent:0xb26742});
 wing(-81,38,54.38,13.52,4,PI/2,{tower:true});
 zone='09 · 千年园与凤凰亭';
 at(43,.1,112,()=>{
  paving(0,0,31,44,.118);lawn(0,0,24,23,.147);
  hall(0,-4.8,9.3,7.27,1,.08,'凤凰亭',0xb44b21,true);
  oldTree(-10,4.66,15);pine(11.1,-6,10.8,false,0xdf90cc);pine(11.1,-14,9.1,false,0xdc88aa);
  for(let n=0;n<7;n++)pine(-11,-16+n*5.28,7.29,true);
  tablet(8,6,2.43,1.26,'千年园',-.22);
  flowering(6.2,8.43,6,1.27,0xd696eb);
  for(let s of [-1,1]){light(s*4.27,5.32);bench(s*8.25,1.83,-s*PI/2)}
 });
 // The low stone bridge is deliberately kept walkable.
 at(43,.11,124.82,()=>{
  box(0,.179,0,20,.135,5.7,0x317676,K.pond);
  for(let j=0;j<=28;j++){
   let z=(j-14)*.314,y=.49+.82*(1-pow((j-14)/14,2));
   box(0,y-.145,z,3.9,.287,.325,0xc6c0ac,K.stone);floor(0,z,3.9,.326,y);
   for(let u of [-1,1]){
    box(u*1.85,y+.326,z,.183,.586,.324,0xccc5b1,K.stone);
    box(u*1.85,y+.661,z,.245,.1,.33,pearl);
    if(j%4===0){box(u*1.85,y+.45,z,.306,1.061,.315,pearl);ball(u*1.85,y+1.005,z,.17,.2,.17,0xdfd9bc,K.stone)}
   }
  }
  for(let u of [-1,1]){solid(u*1.85,0,.218,9.25);solid(u*6.022,0,8,5.72)}
 });
 zone='10 · 韩江岸与古城墙';
 for(let i=0;i<3;i++){
  let x=87-i*13,y=6.5+i*7.9;
  retaining(x,-44,13.1,y,80-7*i);
  at(x,y,-44,()=>{
   paving(0,0,12.92,78-7*i,.06,0xb6a38a);railRun(5.87,0,0,77-7*i,PI/2,1.05,true);
   for(let j=-5;j<=5;j++){
    let z=j*6.9;
    if(abs(z)>30||((i===0||i===1)&&abs(z)<3))pine(1.5,z,R(7,12),true);
    if(j%2===0)light(5.19,z,2.96)
   }
  });
  for(let j=0;j<6;j++)box(x+6.6,1.06+j*1.014,-44,.238,.118,79-7*i,0x7c7264,K.stone)
 }
 at(85,6.5,-63,()=>hall(0,0,22.17,8.6,1,PI/2,'',0xd97c2b,true));
 at(86,6.5,-25,()=>hall(0,0,16.2,9.24,1,PI/2,'',0xd58836,true));
 at(59,22.3,-47,()=>hall(0,0,25.08,9.04,2,PI/2,'',0xc76b37));
 at(36,levels[5],-45,()=>hall(0,0,28.45,11.28,2,PI/2,'',0xc15f2b));
 // Riverside vista and the stone embankment with a small passing boat.
 for(let i=0;i<23;i++){pine(101,-81+i*3.42,i>=10&&i<=15?R(2.34,3.86):R(5.26,8.18),true);if(i%5===0)light(106,-79+i*3.42,4)}
 for(let [x,z,a] of [[192,-12,.29],[157,-94,-.314],[245,115,.1]])group(x,0,z,a,()=>{
  box(0,.303,0,3.186,.82,11.44,0x4d6a67,K.wood);box(0,.774,0,3.42,.177,11.84,0xe7ce9f,K.wood);
  box(0,1.42,0,2.72,1.28,6.22,0xf1d9b0);box(0,1.722,0,2.781,.565,6.32,shadow,K.window);box(0,2.22,0,3.36,.252,7.5,0x526974);
 });
 zone='11 · 运动场';
 paving(87,74,44,86,.139);
 lanes(87,73,38,79,4);
 for(let x of [66.78,107.77])for(let z of [45,100])fieldLights(x,z,14.8,atan2(87-x,73-z));
 for(let j=0;j<5;j++)pine(63,42+j*12.07,R(7.05,10.5));
 wing(101,-13,17.35,10,2,0,{open:false,glass:0x51796b,accent:0x9a663f});
 zone='12 · 篮球场';
 court(80,12);court(98.62,12);
 zone='13 · 林荫与校园小径';
 for(let i=1;i<=5;i++){
  let y=levels[i],width=W[i];
  at(0,y,0,()=>{
   for(let s of [-1,1]){
    let X=s*(width-2.27),Z=landing[i];
    for(let j=0;j<3;j++)pine(X,Z-2.75-j*6.59,R(6.4,10.28),true);
    if(i!==1)pine(s*9.92,Z-2.98,R(8.2,12.4),false,i===3?0xe99891:0);
    light(s*(width-8.52),Z-3.2)
   }
  })
 }
 at(0,levels[5],0,()=>{copse(-36,-39,17,49,34,11);copse(1,-60,83,7,24,12.3)});
 copse(-60,-46,12,83,34,13);copse(-86,-64,40,39,44,12);
 for(let j=0;j<27;j++){pine(-94,-79+j*7.3,R(7.4,13.53),true);if(j%3===0)light(-90,-79+j*7.3)}
 for(let j=0;j<30;j++)if((j<12||j>16)&&(j<18||j>23))pine(-94+j*6.69,123,R(5.46,10.38),true);
 zone='14 · 潮州古城与远山';
 town(-197,-2,12,11,-.064);town(-22,224,19,8,.036);town(-209,204,12,8,-.08);
 town(-90,-306,20,7,.13,false);town(428,26,8,15,.021,false);
 copse(304,5,21,506,106,13.53);copse(-21,-219,475,24,103,12);
 // Multi-layered stonework, shade trees and hanging vines on the exposed east face.
 zone='13 · 林荫与校园小径';
 for(let i=0;i<3;i++){
  let X=87-i*13,Y=6.5+i*7.9;
  at(X,Y,-44,()=>{
   for(let n=0;n<32;n++){
    let Z=R(-36+i*2.6,36-i*2.6);
    if(i===1||abs(Z)>27||abs(Z)<8){
     let x=R(-4,2.78);
     if(i===1&&n%4===0)pine(x,Z,R(6.1,9.52));
     else pine(x,Z,R(3.72,i===1?10.55:7.45),true)
    }
   }
   for(let k=0;k<43;k++){
    let Z=R(-36+i*2,36-i*2);
    if(k%3===0&&abs(Z-5)>3.6)for(let j=0;j<4;j++)ball(6.77+R(-.11,.18),.1-j*.64,Z+.31*j,1.1-j*.184,R(.56,1.51),R(.81,2.8),pick(canopy),K.leaf,'bud')
   }
   for(let line=0;line<9;line++)for(let k=0;k<18;k++){
    const D=(74-7*i)/18;
    box(6.5,-.51-line*.786,(k-8.5+(line%2)*.42)*D,.273,.733,D-.055,col(0x978776,R(.81,1.096)),K.stone)
   }
  })
 }
 at(0,levels[5],0,()=>{
  copse(29,-61,25,9,20,9.6);
  copse(-27,-43,26,36,42,13.2);
  for(let s of [-1,1])for(let i=0;i<5;i++)pine(s*(17.88+i*5.16),-17.89,R(10.02,15.76),true)
 });
 for(let i=0;i<5;i++)at(0,levels[i],0,()=>{
  let z=landing[i+1]+1.28;
  for(let s of [-1,1]){
   for(let n=0;n<10;n++){
    let x=s*R(8.6,45);
    ball(x,5.81,z-.9,R(1.1,1.9),R(.53,1.24),.841,pick(canopy),K.leaf,'bud');
   }
   if(i){pine(15*s,z+1,R(8.64,13.16),true);pine(44*s,z+1.2,R(9.58,14.44),true)}
  }
 });
 copse(-79,-19,26,43,34,11.72);copse(-74,89,25,31,22,12.46);
 copse(4,-80,167,19,148,13.9);
 copse(-106,9,15,210,148,8.8);
 for(let j=0;j<15;j++){pine(108,31+5.22*j,R(4.9,7.75),true)}
 zone='14 · 潮州古城与远山';
 copse(-180,12,153,270,175,10.1);copse(-13,192,194,94,156,10.6);
 horizon();

 return {geo,batches,blockers,contact,lamps,floors,K};
}
