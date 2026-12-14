// Re-render the camera paths with an independent Chromium context. No network access needed.
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const {pathToFileURL}=require('url'),{execFileSync,spawn}=require('child_process'),{once}=require('events');
process.chdir(__dirname);
const tall=process.argv.includes('--portrait'),film=process.argv.includes('--film'),full=process.argv.includes('--full'),single=process.argv.includes('--one');
const frame=tall?[1080,1920]:[1920,1080],thumb=tall?[360,640]:[640,360];
const [width,height]=film||single?frame:thumb;
const pathView=pathToFileURL(path.resolve('capture.html')).href;
const name=tall?'tall':'wide';
function ffmpeg(){
 if(process.env.FFMPEG)return process.env.FFMPEG;
 try{execFileSync('ffmpeg',['-version'],{stdio:'ignore'});return 'ffmpeg'}
 catch{return execFileSync(process.env.PYTHON||'python3',['-c','import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())']).toString().trim()}
}
(async()=>{
 const browser=await chromium.launch({headless:true,channel:process.env.BROWSER_CHANNEL||'chrome',args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling','--allow-file-access-from-files']});
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});let errors=[];
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack?.slice(0,630))});
 page.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,600));errors.push(m.text().slice(0,120))}});
 try{
  await page.goto(pathView);await page.evaluate(()=>fontReady);await page.evaluate(()=>document.fonts.ready);
  if(errors.length)throw Error(errors.join(' '));
  let cfg=await page.evaluate(()=>CAMPUS);
  const take=async(i,f,o={})=>{const bin=Buffer.from(await page.evaluate(v=>window.take(...v),[i,f,o]),'base64');if(bin.length<2570||errors.length)throw Error('Render '+i+'/'+f);return bin};
  fs.mkdirSync('checks',{recursive:true});fs.mkdirSync('release',{recursive:true});
  if(!film){
   if(single){
    const gallery=['cover','gate','library','lake','stadium','lights'];
    for(let [k,i] of cfg.gallery.entries())fs.writeFileSync('checks/'+gallery[k]+'.jpg',await take(i,.5));
   }else{
    for(let i=0;i<14;i++)fs.writeFileSync('checks/'+name+i+'.jpg',await take(i,.53,{caption:true}));
    if(!tall){
     const stations=await page.evaluate(()=>CAMPUS.sites.map(([_,x,z,X,Y,Z,h])=>{
      let y=model.terrainY(x,z);
      for(let [cx,cz,w,d,a,H,slope] of model.floors){
       let dx=(x-cx)*Math.cos(a)-(z-cz)*Math.sin(a),dz=(x-cx)*Math.sin(a)+(z-cz)*Math.cos(a);
       if(Math.abs(dx)<=w&&Math.abs(dz)<=d)y=Math.max(y,H+slope*(dz/d))
      }
      return [x,h<5?h+y:h,z,X,Y,Z,h<5?63:52]
     }));
     for(let [i,pose] of stations.entries())fs.writeFileSync('checks/place'+i+'.jpg',await take(0,0,{pose,light:0}))
    }
   }
   console.log(name,'proofs completed',errors);return
  }
  const ff=ffmpeg(),fps=30,length=full?6:3,shots=full?Array.from({length:14},(_,i)=>i):cfg.clip;
  const duration=length*shots.length,title=cfg.title+' · '+cfg.name;
  const filename='release/'+(tall?'05 手机竖版 · ':'01 ')+title+'.mp4';
  const encode=spawn(ff,['-loglevel','error','-y','-framerate',String(fps),'-f','image2pipe','-c:v','mjpeg','-i','pipe:0','-i',fs.existsSync('checks/score.mp3')?'checks/score.mp3':'assets/score.mp3','-t',String(duration),'-vf','scale=iw:ih:in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p','-af','afade=t=in:st=0:d=0.48,afade=t=out:st='+(duration-2.4)+':d=2.39','-c:v','libx264','-pix_fmt','yuv420p','-profile:v','high','-crf','18','-preset','fast','-threads','5','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','192k','-movflags','+faststart','-metadata','title='+title,'-metadata','comment=校园漫游 · 三维艺术重构',filename],{stdio:['pipe','inherit','inherit']});
  const done=once(encode,'exit'),start=Date.now();
  let count=0;
  for(let [order,i] of shots.entries()){
   const frames=fps*length;
   for(let q=0;q<frames;q++){
    const t=count/fps,frame=await take(i,q/(frames-1),{time:t,caption:true,number:order+1,fade:Math.min(1,(duration-t)*1.6,t*3.55)});
    if(!encode.stdin.write(frame))await once(encode.stdin,'drain');count++
   }
   console.log(name,'scenes',order+1,'of',shots.length,Math.round((Date.now()-start)/1000)+'s')
  }
  encode.stdin.end();const [exit]=await done;
  if(exit)throw Error('Video encoder exited '+exit);
  console.log(filename,count,Math.round(fs.statSync(filename).size/1e6)+'MB');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
