// [title, subtitle, lighting, camera in, camera out]. Units in metres.
const SHOTS=[
 ["礐石山海","THE BAY FROM QUESHI",0,[-161,132,331,-11,22,-24,51],[-126,133,305,-9,21,-23,53]],
 ["校门晨光","THE MAIN GATE",0,[-56.53,5.36,110,-52.25,5.08,82,44.35],[-53.61,4.276,107.96,-51.12,5.027,82,45.1]],
 ["广东金中","THE INSCRIBED STONE",0,[-65.2,4.17,78.54,-67.97,3.38,70.95,40],[-68.007,3.774,77.599,-67.9,3.481,70.91,45.7]],
 ["棕榈大道","ROYAL PALMS",0,[-57.62,5.62,62,-56,14.1,8,54],[-56.89,8.49,43,-57,19.77,-14,53]],
 ["第三教学楼","THE THIRD TEACHING BLOCK",0,[-57.84,17.87,-1.16,-57,30,-48,48],[-56.22,24.65,-17,-57,30.384,-48,53]],
 ["守素亭","SHOUSU PAVILION",0,[-89.22,12.81,43.55,-84,14.6,29,42],[-82.1,12.86,41.353,-84,14.56,29,47]],
 ["饶园","RAO GARDEN",0,[-0.76,18.71,-39.16,11,16.46,-56,44],[9.264,16.08,-40.29,11,16.142,-55,44]],
 ["天象厅","PLANETARIUM",0,[21.11,20.81,-87.65,32,19.31,-110,49],[33.35,21.39,-89.46,32,19.26,-110,53]],
 ["人行天梯","THE STONE PATH",1,[108.61,16.74,-29.33,109,28.21,-65,55],[109.21,20.54,-42.84,109,27,-64,57]],
 ["望海","SHANTOU BAY",1,[92,34,-215,-102,18,-514,32],[60,31,-238,-124,19,-534,32]],
 ["山海之间","EVENING OVER THE HILLS",1,[-154,143,247,13,27,-44,46],[-85,122,238,5,25,-49,47]],
 ["运动场","ATHLETICS AT NIGHT",2,[-16,24,198,-60,4.56,243,47],[-35,17,208,-62,5,242,43.55]],
 ["灯火书窗","AFTER HOURS",2,[-28,17.9,73,-13,14.576,41,47],[-12,16.27,69,-13,15.35,41,51]],
 ["山海金中","JINSHAN IN LIGHTS",2,[-110,133,258,-13,19,4,53],[-162,171,293,-14,24,12,50]]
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
