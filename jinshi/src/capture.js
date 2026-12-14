const canvas=document.querySelector('canvas');
const model=makeCampus(THREE),game=stage(canvas,model),cam=game.camera;
const title=document.createElement('canvas'); title.width=innerWidth;title.height=innerHeight;
const pen=title.getContext('2d');game.resize(innerWidth,innerHeight);
const vertical=innerWidth<innerHeight;
const fontReady=document.fonts.load('700 64px Brush','山学');
function take(i,f=.5,opts={}){
 const shot=shotAt(i,f),light=opts.light??shot.light;
 let pose=opts.pose??shot.pose;
 if(vertical&&!opts.pose){
  if(CAMPUS.vertical?.[i]){
   const [a,b]=CAMPUS.vertical[i];
   pose=a.map((v,j)=>v+(b[j]-v)*f);
  }else pose=[...pose.slice(0,6),Math.min(78,pose[6]+19)]
 }
 game.lighting(light);place(game.camera,pose);game.draw(opts.time??(i+f)*6);
 if(!opts.caption)return canvas.toDataURL('image/jpeg',.93).slice(23);
 const w=title.width,h=title.height,m=Math.min(w,h)/720;
 pen.save();pen.drawImage(canvas,0,0,w,h);
 let g=pen.createLinearGradient(0,h,0,h*(vertical?.55:.53));
 g.addColorStop(0,'#041e24c7');g.addColorStop(1,'#031a1b00');pen.fillStyle=g;pen.fillRect(0,0,w,h);
 let x=(vertical?49:66)*m,y=h-(vertical?137:65)*m;
 pen.globalAlpha=Math.min(1,.2+f*9,.2+(1-f)*9);
 y+=Math.max(0,1-f*7)**2*9*m;
 pen.fillStyle='#ffdd91';pen.font='bold '+16*m+'px Georgia';
 pen.fillText(String(opts.number??(i+1)).padStart(2,'0'),x,y-75*m);
 pen.fillRect(x+38*m,y-81*m,48*m,1.6*m);
 pen.fillStyle='#fbf3e3';pen.font='500 '+16*m+'px Georgia';pen.letterSpacing=2.5*m+'px';
 pen.fillText(shot.sub,x+101*m,y-75*m);
 pen.font='700 '+(shot.label.length>7?44:54)*m+'px Brush';pen.letterSpacing=2.8*m+'px';pen.fillText(shot.label,x,y);
 pen.font='500 '+17*m+'px Brush';pen.textAlign='right';pen.globalAlpha=.88;
 pen.fillText(CAMPUS.name,w-40*m,48*m);
 if((opts.fade??1)<1){pen.globalAlpha=1-opts.fade;pen.fillStyle='#07171d';pen.fillRect(0,0,w,h)}
 pen.restore();
 return title.toDataURL('image/jpeg',.944).slice(23)
}
window.take=take;
