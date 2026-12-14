function animateCampus(T,scene){
 const group=new T.Group();scene.add(group);
 const v=(x,y,z)=>new T.Vector3(x,y,z),up=v(0,1,0);
 const ball=new T.IcosahedronGeometry(1,1),limb=new T.CylinderGeometry(.84,1,1,7),box=new T.BoxGeometry(1,1,1);
 const materials=new Map(),{sin,cos,PI}=Math;
 function part(owner,geo,color,w,h,d,x=0,y=0,z=0){
  if(!materials.has(color))materials.set(color,new T.MeshBasicMaterial({color,side:T.DoubleSide}));
  let obj=new T.Mesh(geo,materials.get(color));obj.scale.set(w,h,d);obj.position.set(x,y,z);owner.add(obj);return obj
 }
 let birds=[];
 for(let i=0;i<10;i++){
  let b=new T.Group();group.add(b);
  part(b,ball,0x32434b,.115,.081,.36);
  let wings=[];
  for(let s of [-1,1]){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,0,.11,s*.41,.07,.24,s*.96,0,-.37,s*.4,0,-.08,0,0,-.18],3));g.setIndex([0,1,3,3,1,2,0,3,4]);
   wings.push(part(b,g,0x32434b,1,1,1))
  }
  birds.push({b,wings})
 }
 function animate(t,mode){
  group.visible=true;
  for(let [k,m] of materials)m.color.set(k).multiplyScalar(mode===2?.63:mode===1?.91:1);
  birds.forEach(({b,wings},i)=>{
   b.visible=mode!==2;
   let a=t*.084+i*.037,r=63+(i%4)*4+i*.64;
   b.position.set(-12+sin(a)*r,57+i*.27+2.05*sin(2*a+i),-51-cos(a)*r);
   b.rotation.y=PI/2-a;
   wings[0].rotation.z=.47*sin(11*t+i*4);wings[1].rotation.z=-wings[0].rotation.z
  });
 }
 animate.hide=()=>group.visible=false;
 return animate
}
