// A static orthographic depth pass keeps shadows stable during a walk.
// Materials work in display space to keep the illustrated palette consistent.
function stage(canvas, model) {
  const T = THREE,
    V = T.Vector3,
    M = T.Matrix4,
    clamp = T.MathUtils.clamp;
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: false,
    antialias: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: false,
  });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(52, 16 / 9, 0.14, 1540);
  camera.rotation.order = 'YXZ';
  const phone = matchMedia('(pointer:coarse)').matches;
  const S = Math.min(renderer.capabilities.maxTextureSize, phone ? 2048 : 4096);
  const shadow = new T.WebGLRenderTarget(S, S, {
    minFilter: T.NearestFilter,
    magFilter: T.NearestFilter,
  });
  shadow.depthTexture = new T.DepthTexture(S, S, T.UnsignedIntType);
  const sunCam = new T.OrthographicCamera(-298, 298, 298, -298, 1, 1200),
    focus = new V(27, 0, 53);
  const mirror = new T.WebGLRenderTarget(896, 512),
    refCam = camera.clone();
  const make = (v) => ({ value: v });
  const u = {
    t: make(0),
    sun: make(new V(-0.7, 0.72, 0.52).normalize()),
    night: make(0),
    dusk: make(0),
    mapDepth: make(null),
    sunVP: make(new M()),
    ao: make(null),
    grain: make(null),
    cloud: make(null),
    waterTex: make(null),
    reflectVP: make(new M()),
    inMirror: make(0),
    haveMirror: make(0),
    px: make(1 / S),
    sizeY: make(720),
  };
  const tex = (n, fun) => {
    let c = document.createElement('canvas');
    c.width = c.height = n;
    let ctx = c.getContext('2d');
    fun(ctx, n);
    let texture = new T.CanvasTexture(c);
    texture.anisotropy = 4;
    return texture;
  };
  u.ao.value = tex(2048, (ctx, n) => {
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, n, n);
    let s = n / 684;
    ctx.setTransform(s, 0, 0, -s, s * 300, s * 350);
    for (let [x, z, w, d, a, b, yaw] of model.contact) {
      ctx.save();
      ctx.translate(x, z);
      ctx.rotate(-yaw);
      let glow = 0.3 * b;
      for (let i = 0; i < 6; i++) {
        let grow = glow * i;
        ctx.fillStyle = 'rgba(0,0,0,' + a * (1 - i / 7) * 0.47 + ')';
        ctx.fillRect(-w * 0.5 - grow, -d * 0.5 - grow, w + grow * 2, d + grow * 2);
      }
      ctx.restore();
    }
    // Pools of warm light on the paths, recorded in the red channel.
    ctx.globalCompositeOperation = 'multiply';
    for (let [x, y, z, b] of model.lamps) {
      let r = Math.max(2.7, y * 1.3) * Math.pow(b, 0.45),
        gr = ctx.createRadialGradient(x, z, 0, x, z, r);
      gr.addColorStop(0, 'rgba(0,255,255,.94)');
      gr.addColorStop(0.55, 'rgba(0,255,255,.36)');
      gr.addColorStop(1, 'rgba(0,255,255,0)');
      ctx.fillStyle = gr;
      ctx.fillRect(x - r, z - r, r * 2, r * 2);
    }
  });
  let seed = 67,
    rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  u.grain.value = tex(256, (c, n) => {
    const d = c.createImageData(n, n);
    for (let i = 0; i < d.data.length; i += 4) {
      d.data[i] = rand() * 255;
      d.data[i + 1] = rand() * 255;
      d.data[i + 2] = rand() * 255;
      d.data[i + 3] = 255;
    }
    c.putImageData(d, 0, 0);
  });
  u.cloud.value = tex(512, (c, n) => {
    const d = c.createImageData(n, n),
      a = new Float32Array(65536).map(() => rand());
    const sm = (x) => x * x * (3 - 2 * x);
    function noise(x, y, l) {
      let X = Math.floor(x),
        Y = Math.floor(y),
        u = sm(x - X),
        v = sm(y - Y);
      const b = (i, j) => a[((X + i) % l) + 256 * ((Y + j) % l)];
      return (1 - v) * ((1 - u) * b(0, 0) + u * b(1, 0)) + v * ((1 - u) * b(0, 1) + u * b(1, 1));
    }
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        let v = 0,
          h = 0.5;
        for (let l = 4; l <= 256; l *= 2) {
          v += h * noise((i * l) / n, (j * l) / n, l);
          h *= 0.52;
        }
        let b = 4 * (j * n + i);
        d.data[b] = d.data[b + 1] = d.data[b + 2] = 255 * v;
        d.data[b + 3] = 255;
      }
    c.putImageData(d, 0, 0);
  });
  for (let i of [u.grain, u.cloud]) i.value.wrapS = i.value.wrapT = T.RepeatWrapping;
  const common = `
 uniform float t,night,dusk,inMirror,haveMirror,px;
 uniform vec3 sun;
 uniform sampler2D cloud,grain,ao,waterTex,mapDepth;
 uniform mat4 sunVP,reflectVP;
 vec3 horizon(){return mix(mix(vec3(.78,.882,.94),vec3(1.,.765,.57),dusk),vec3(.225,.283,.428),night);}
 float hsh(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.0058388))));}
 vec3 sky(vec3 dir){
  float h=max(dir.y,0.),f=pow(h,.51);
  vec3 top=mix(mix(vec3(.11,.46,.82),vec3(.19,.382,.645),dusk),vec3(.025,.043,.131),night);
  vec3 c=mix(horizon(),top,smoothstep(.0,1.02,f*1.33));
  float align=clamp(dot(dir,sun),0.,1.);
  vec2 v=dir.xz/(h+.091)*.098+vec2(.3+t*.00096,.1);
  float clouds=texture2D(cloud,v*1.5).r*.81+texture2D(cloud,v*5.).r*.19;
  float alpha=smoothstep(.472,.68,clouds)*smoothstep(.009,.19,h);
  c=mix(c,mix(vec3(1.,.987,.94),vec3(1.,.784,.66),dusk),alpha*(1.-night*.89)*.93);
  if(night>.03){
   vec2 p=dir.xz/(.32+h)*250.;
   c+=vec3(.85,.92,1.)*smoothstep(.993,1.,hsh(floor(p)))*smoothstep(.28,.0,length(fract(p)-.5))*night*smoothstep(.05,.4,h);
  }
  c+=mix(vec3(1.,.83,.55),vec3(.65,.77,1.),night)*(pow(align,12.)*.122+pow(align,138.)*.34+smoothstep(.99964,.99988,align))*(1.-night*.56);
  return c;
 }`;
  const vtx = `
 attribute vec4 tint;
 varying vec3 p,n;
 varying vec4 detail;
 uniform float t;
 void main(){
  vec4 world=instanceMatrix*vec4(position,1.);
  mat3 m=mat3(instanceMatrix);
  vec3 d=vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));
  n=normalize(m*(normal/max(vec3(0.000001),d)));
  detail=tint;p=world.xyz;
  if(tint.a==10.0){
   p.z+=p.x*(.104*sin(p.x*2.83-t*4.1+p.y*.42)+.038*sin(6.*p.x-t*3.));
   p.y+=p.x*(.032*sin(p.x*1.58-t*3.32)-.041);
   n=normalize(vec3(-.32*p.x*cos(p.x*2.83-t*4.1+p.y*.42),.025,1.));
  }
  if(tint.a==3.0)p.x+=.049*sin(p.x*1.4+p.z*.32+t*1.36)*smoothstep(.3,8.,p.y);
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`;
  const frag =
    common +
    `
 varying vec3 p,n; varying vec4 detail;
 float visibility(vec3 nn){
  vec3 st=(sunVP*vec4(p+nn*.115,1.)).xyz*.5+.5;
  if(min(st.x,st.y)<.002||max(st.x,st.y)>.998)return 1.;
  float r=0.,b=.000075+.00014*(1.-abs(dot(nn,sun)));
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
    r+=step(st.z-b, texture2D(mapDepth,st.xy+vec2(float(i),float(j))*px*1.04).x);
  }
  return r/9.;
 }
 float grid(vec2 uv,float width){
  vec2 q=max(fwidth(uv),vec2(.0001));
  vec2 g=1.-smoothstep(vec2(width),vec2(width)+q,abs(fract(uv+.5)-.5));
  g*=1.-smoothstep(.012,.41,q);
  return max(g.x,g.y);
 }
 void main(){
  int k=int(detail.w+.5);
  if(abs(detail.w-10.)<.1&&detail.r>.99)discard;
  if(inMirror>.5&&(p.y<.31||k==18||k==7))discard;
  vec3 N=normalize(n),V=normalize(cameraPosition-p);
  if(dot(N,V)<0.)N=-N;
  vec3 R=reflect(-V,N);
  float dist=distance(p,cameraPosition);
  vec3 raw=detail.rgb;
  vec3 a=abs(N);
  vec2 uv=a.y>.65?p.xz:vec2(a.x>a.z?p.z:p.x,p.y);
  vec2 noise=texture2D(grain,uv*.117).rg-.5;
  float shade=texture2D(cloud,uv*.073).r-.5;
  vec2 ground=texture2D(ao,(p.xz+vec2(300.,334.))/684.).rg;
  float occl=1.-(1.-ground.y)*.81*exp(-max(.0,p.y-.09)*.88);
  float lamplight=(ground.y-ground.x)*exp(-max(.0,p.y-.31)*.57);
  float ndl=max(0.,dot(N,sun));
  float shadow=visibility(N);
  vec3 ambient=mix(vec3(.56,.672,.815),vec3(.627,.631,.73),dusk);
  vec3 beam=mix(vec3(.61,.53,.372),vec3(1.01,.64,.325),dusk);
  ambient=mix(ambient,vec3(.249,.352,.565),night);
  beam=mix(beam,vec3(.128,.162,.253),night);
  vec3 lumin=ambient*(.83+N.y*.152)+beam*ndl*shadow;
  if(k==3){
   lumin+=.12*abs(dot(N,sun))*(1.-.8*night);
   raw*=.928+noise.x*.14+shade*.41+N.y*.142;
  }else if(k==5){
   raw*=.99+noise.x*.24+shade*.32+(texture2D(cloud,p.xz*.009).r-.5)*.21;
  }else if(k==4||k==12||k==0||k==15){
   raw*=1.+noise.x*.051+shade*.072;
   if(k==4||k==12)raw*=1.-.13*grid(uv*(k==4?.91:1.63),.006);
   if(k==15)raw*=1.-.11*grid(uv*vec2(1.7,.2),.021);
  }else if(k==16){
   vec2 w=uv*vec2(3.6,8.1);
   w.x+=mod(floor(w.y),2.)*.5;raw*=1.-.18*grid(w,.036)+shade*.105;
  }else if(k==8||k==9){
   raw*=1.+noise.y*.12+shade*.086;
  }else if(k==13){
   raw*=1.+noise.x*.07+sin(p.y*27.+4.*shade)*.053;
  }
  vec3 c=raw*lumin*occl;
  if(k==1||k==2){
   float flick=sin(p.y*.4+p.x*.04+p.z*.02)*.5+.5;
   vec3 env=sky(R);
   env=mix(env,vec3(.104,.27,.244)*(.83+.28*noise.x),1.-smoothstep(-.08,.072,R.y+.063*shade));
   float fr=pow(1.-abs(dot(V,N)),3.);
   c=mix(c,env*(.86-.14*night),.24+.44*fr);
   c=mix(c,c*vec3(1.09,1.,.94),flick)+pow(max(.0,dot(R,sun)),155.)*.77*shadow;
   float vertical=1.-.29*grid(uv*vec2(.656,.052),.017);
   if(k==2){
    float warm=smoothstep(.02,.92,night+dusk*.48);
    vec3 lamp=mix(vec3(1.23,.781,.358),vec3(.885,.915,.87),smoothstep(.62,.75,flick));
    c=mix(c,lamp*(.83+.22*fract(p.y*.288)),warm*.924);
   }
   c*=vertical;
  }
  if(k==6)c=mix(c,raw*1.33,.45+night*.55);
  if(k==11)c=raw*(.89+.17*ndl+.32*night)+pow(max(dot(R,sun),0.),6.)*.46;
  if(k==10){
   vec2 st=vec2(p.x,18.54-p.y+p.x*(.032*sin(p.x*1.58-t*3.32)-.041));
   vec3 cloth=vec3(.954,.136,.117);
   // The five stars share continuous UVs with the cloth, even when the pole moves in perspective.
   for(int j=0;j<5;j++){
    vec2 center=j==0?vec2(.75,.75):j==1?vec2(1.5,.15):j==2?vec2(1.8,.45):j==3?vec2(1.8,.9):vec2(1.5,1.2);
    float radius=j==0?.45:.15;
    vec2 q=st-center,d=vec2(.75)-center;
    float angle=atan(q.x,-q.y)-(j==0?0.:atan(d.x,-d.y));
    float da=abs(mod(angle+.62831853,1.25663706)-.62831853);
    float r=radius*.30901699/cos(1.25663706-da);
    float aa=min(.019,.6*fwidth(length(q)));
    cloth=mix(cloth,vec3(1.,.87,.21),1.-smoothstep(r-aa,r+aa,length(q)));
   }
   c=cloth*(.89+.14*ndl-.24*night);
  }
  if(k==18||k==7){
   vec2 wave=texture2D(grain,uv*vec2(.019,.091)+t*.013).rg-.5;
   wave+=.29*sin(uv.yx*3.2+t*1.4+shade);
   vec3 e=sky(normalize(R+vec3(wave.x*.04,wave.y*.034,.0)));
   if(haveMirror>.5){
    vec4 q=reflectVP*vec4(p,1.);
    vec2 coord=(q.xy/q.w)*.5+.5;
    e=texture2D(waterTex,clamp(coord+wave*.016,.002,.998)).rgb;
   }
   c=mix(c,e,.73-.43*abs(V.y))+.033*wave.x;
   c+=vec3(1.,.94,.79)*pow(max(dot(normalize(R+vec3(wave.x*.19,wave.y*.21,.0)),sun),0.),110.);
  }
  if(k==9||k==5||k==0||k==8){
   vec2 b=max(abs(p.xz-vec2(-94.,145.))-vec2(51.,80.),vec2(0.));
   float lit=1.-smoothstep(0.,14.,length(b));
   if(abs(p.x+145.)<7.&&abs(p.z-145.)<39.&&p.y<12.)c+=raw*vec3(.54,.51,.43)*night;
   c+=raw*lit*max(0.,1.-p.y*.27)*vec3(.44,.483,.442)*night;
  }
  c+=vec3(1.,.685,.322)*lamplight*(night*.84+dusk*.12);
  if(p.z< -89.&&p.z> -128.&&p.x> -12.&&p.x<8.&&p.y<4.31)c+=raw*vec3(.39,.31,.19);
  float fog=1.-exp(-pow(dist*(.00164+.00039*dusk),1.64));
  if(k==17)fog=max(.23,fog);
  c=mix(c,horizon(),min(1.,fog));
  c+=vec3(1.,.616,.29)*(.068+.138*dusk)*(1.-night)*pow(max(0.,dot(-V,sun)),9.);
  c+=.006*(hsh(gl_FragCoord.xy)-.5);
  gl_FragColor=vec4(c,1.);
 }`;
  const mat = new T.ShaderMaterial({
    vertexShader: vtx,
    fragmentShader: frag,
    uniforms: u,
    side: T.DoubleSide,
  });
  const batchGroups = new T.Group();
  scene.add(batchGroups);
  const partial = new Map();
  for (let batch of Object.values(model.batches))
    for (let entry of batch) {
      const [id, zone, _, k, e] = entry;
      let cell =
        zone +
        (id === 'box' || id === 'bud' || id === 'crown'
          ? '_' + Math.floor((e[12] + 60) / 110) + '_' + Math.floor((e[14] + 40) / 110)
          : '');
      let gname = ['box', 'bud', 'crown', 'c5', 'c8', 'c12'].includes(id) ? id + cell : id;
      if (!partial.has(gname)) partial.set(gname, []);
      partial.get(gname).push(entry);
    }
  // Combine unique geometry to reduce draw calls for curves, ponds, lettering and track lines.
  const other = {};
  for (let [name, batch] of partial) {
    let id = batch[0][0],
      g = model.geo[id];
    if (batch.length < 6 || g.userData.bin === 'unique') {
      for (let [type, zone, c, k, e] of batch) {
        let d = (other[zone] ??= { p: [], n: [], ix: [], color: [] });
        let clone = model.geo[type].clone().applyMatrix4(new M().fromArray(e));
        let n = clone.attributes.position.count,
          base = d.p.length / 3;
        for (let v of clone.attributes.position.array) d.p.push(v);
        for (let v of clone.attributes.normal.array) d.n.push(v);
        for (let j = 0; j < n; j++)
          d.color.push((c >> 16) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255, k);
        if (clone.index) for (let i of clone.index.array) d.ix.push(i + base);
        else for (let i = 0; i < n; i++) d.ix.push(base + i);
      }
      continue;
    }
    let geom = g.clone(),
      mesh = new T.InstancedMesh(geom, mat, batch.length),
      color = [];
    batch.forEach(([name, z, c, k, e], i) => {
      mesh.setMatrixAt(i, new M().fromArray(e));
      color.push((c >> 16) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255, k);
    });
    geom.setAttribute('tint', new T.InstancedBufferAttribute(new Float32Array(color), 4));
    mesh.computeBoundingSphere();
    batchGroups.add(mesh);
  }
  for (let d of Object.values(other)) {
    const g = new T.BufferGeometry();
    for (let [name, v, stride] of [
      ['position', d.p, 3],
      ['normal', d.n, 3],
      ['tint', d.color, 4],
    ])
      g.setAttribute(name, new T.Float32BufferAttribute(v, stride));
    g.setIndex(d.ix);
    let m = new T.InstancedMesh(g, mat, 1);
    m.setMatrixAt(0, new M());
    batchGroups.add(m);
  }
  const sky = new T.Mesh(
    new T.SphereGeometry(1180, 36, 19),
    new T.ShaderMaterial({
      uniforms: u,
      side: T.BackSide,
      depthWrite: false,
      vertexShader:
        'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);}',
      fragmentShader:
        common +
        'varying vec3 ray;void main(){gl_FragColor=vec4(sky(normalize(ray))+.004*(hsh(gl_FragCoord.xy)-.5),1.);}',
    }),
  );
  sky.frustumCulled = false;
  sky.renderOrder = 100;
  scene.add(sky);
  const lights = new T.BufferGeometry();
  lights.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      model.lamps.flatMap((p) => p.slice(0, 3)),
      3,
    ),
  );
  lights.setAttribute(
    'st',
    new T.Float32BufferAttribute(
      model.lamps.flatMap((p) => p.slice(3)),
      2,
    ),
  );
  const halos = new T.Points(
    lights,
    new T.ShaderMaterial({
      uniforms: u,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `attribute vec2 st; varying float tone,alpha;uniform float sizeY,night,dusk;
   void main(){vec4 v=modelViewMatrix*vec4(position,1.);tone=st.y;alpha=(night*.89+dusk*.23)*min(1.,370./max(1.,-v.z));v.z+=.26;gl_Position=projectionMatrix*v;gl_PointSize=clamp(st.x*sizeY*5./max(.2,-v.z),3.,290.);}`,
      fragmentShader: `varying float tone,alpha;void main(){float r=length(gl_PointCoord-.5)*2.;float s=max(0.,1.-r);float glow=pow(s,3.)*.27+pow(s,11.)*.46+pow(s,32.);gl_FragColor=vec4(mix(vec3(1.,.614,.257),vec3(.73,.91,1.),tone),alpha*glow);}`,
    }),
  );
  scene.add(halos);
  const life = animateCampus(T, scene);
  const depthMat = new T.MeshDepthMaterial({ side: T.DoubleSide });
  let mode = -1;
  function lighting(i) {
    if (i === mode) return;
    mode = i;
    u.dusk.value = i === 1 ? 1 : 0;
    u.night.value = i === 2 ? 1 : 0;
    u.sun.value
      .set(
        ...[
          [-0.64, 0.91, 0.52],
          [-0.85, 0.32, 0.42],
          [0.28, 0.59, -0.82],
        ][i],
      )
      .normalize();
    sunCam.position.copy(focus).addScaledVector(u.sun.value, 640);
    sunCam.lookAt(focus);
    sunCam.updateMatrixWorld();
    u.sunVP.value.multiplyMatrices(sunCam.projectionMatrix, sunCam.matrixWorldInverse);
    life.hide();
    sky.visible = halos.visible = false;
    scene.overrideMaterial = depthMat;
    renderer.setRenderTarget(shadow);
    renderer.render(scene, sunCam);
    renderer.setRenderTarget(null);
    u.mapDepth.value = shadow.depthTexture;
    scene.overrideMaterial = null;
    sky.visible = halos.visible = true;
  }
  function resize(w, h, scale = 1) {
    renderer.setPixelRatio(scale);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    u.sizeY.value = h * scale;
  }
  function draw(time) {
    u.t.value = time;
    camera.near = clamp((camera.position.y - 26) * 0.023, 0.105, 12);
    camera.updateProjectionMatrix();
    life(time, mode);
    let p = camera.position;
    let visible = Math.hypot(p.x - 106, p.z - 47) < 65 || Math.hypot(p.x, p.z + 27) < 56;
    u.haveMirror.value = 0;
    if (visible && !phone && p.y > 0.44) {
      const h = Math.hypot(p.x - 106, p.z - 47) < 65 ? 0.295 : 0.205;
      refCam.copy(camera);
      let dir = camera.getWorldDirection(new V());
      dir.y *= -1;
      refCam.position.y = 2 * h - p.y;
      refCam.up.set(0, -1, 0);
      refCam.lookAt(refCam.position.clone().add(dir));
      refCam.updateMatrixWorld();
      u.reflectVP.value.multiplyMatrices(refCam.projectionMatrix, refCam.matrixWorldInverse);
      u.inMirror.value = 1;
      u.waterTex.value = null;
      renderer.setRenderTarget(mirror);
      renderer.render(scene, refCam);
      renderer.setRenderTarget(null);
      u.inMirror.value = 0;
      u.waterTex.value = mirror.texture;
      u.haveMirror.value = 1;
    }
    renderer.render(scene, camera);
  }
  return { renderer, camera, resize, draw, lighting };
}
