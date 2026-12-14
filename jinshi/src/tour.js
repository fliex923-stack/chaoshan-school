// [title, subtitle, lighting, camera in, camera out]. Units in metres.
const SHOTS=[
 ["韩江金山","THE RIVER HILL",0,[201,104,104,16,11,11,48],[158,85,133,12,12,15,49]],
 ["榕荫山门","THE OLD GATE",0,[-1.44,3.334,110.75,3.06,5.12,87,43.5],[1.49,3.442,108.3,3.53,5.16,87,44.1]],
 ["青云阶","185 STEPS",0,[0.22,3.25,82.1,0,11,66,55],[-0.05,7.27,73,0,15.3,52,56]],
 ["多士向臻","IN STONE",0,[-9.36,8.16,66.23,-12.36,8.976,57.76,46],[-13.06,8.3,65.61,-12.04,8.917,57.75,47]],
 ["金山书院","THE ACADEMY",0,[16.53,10.63,76.67,29,10.45,60,51],[25.28,10.39,74,29,10.38,59.75,52]],
 ["校史馆","SCHOOL HISTORY",0,[-34.69,16.75,54.27,-27,16.72,37.26,49],[-25.12,16.1,51.84,-27,16.63,37.26,52]],
 ["选堂书廊","THE CALLIGRAPHY GALLERY",0,[0.39,32.29,-6.34,0,32.6,-20,49],[-0.1,32.06,-10.55,0,32.75,-20,55]],
 ["碑廊光影","UNDER THE EAVES",0,[11.08,31.02,-23.2,13.46,30.99,-33.48,59],[11.31,31.05,-30,13.29,31.13,-39.32,57]],
 ["凤凰亭","PHOENIX PAVILION",1,[36,5.53,123,43,4.5,107,47],[44,4.45,120,43,4.04,107,50]],
 ["临江楼台","RIVERSIDE TERRACES",1,[172,36,-92,55,19,-43,41],[161,27,-43,51,20,-43,44]],
 ["金山暮色","SUNSET ON THE HAN",1,[182,78,133,5,18,7,48],[218,75,69,4,16,-8,47]],
 ["灯下球场","AFTER CLASS",2,[114,26,109,80,1,65,55],[98,24,111,78,2,66,54]],
 ["书院夜色","LANTERN LIGHT",2,[24.6,10,74.36,29,9.37,60.8,51],[29.8,9.04,72.3,29,9.68,61.3,56]],
 ["青云金实","JINSHAN AT NIGHT",2,[170,114,172,3,12,26,46],[206,141,197,4,12,21,49]]
];
const SHOT_SECONDS=6;
function shotAt(index,f){
 const [label,sub,light,a,b]=SHOTS[index];
 const p=f*.68+.32*(.5-.5*Math.cos(Math.PI*f));
 return {label,sub,light,pose:a.map((v,i)=>v+(b[i]-v)*p)}
}
function place(cam,v){
 cam.position.set(...v.slice(0,3));cam.lookAt(...v.slice(3,6));cam.fov=v[6];cam.updateProjectionMatrix()
}

function framedPose(i,f,vertical){
 const p=shotAt(i,f).pose;
 if(!vertical)return p;
 if(CAMPUS.vertical?.[i]){
  const [a,b]=CAMPUS.vertical[i];return a.map((v,j)=>v+(b[j]-v)*f)
 }
 return [...p.slice(0,6),Math.min(78,p[6]+19)]
}
