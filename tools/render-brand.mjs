// Render the existing logo mask with the launch palette. No geometry or wordmark changes.
import fs from 'node:fs';import path from 'node:path';import {uiHarness} from './ui-harness.mjs';
const h=await uiHarness();
try {
 const base=path.join(h.root,'assets/brand');
 for(const name of ['mark','logo']){
   const shape=path.join(base,name+'-shape.png');if(!fs.existsSync(shape))fs.copyFileSync(path.join(base,name+'.png'),shape);
 }
 const p=await h.browser.newPage({viewport:{width:1024,height:1024},deviceScaleFactor:1});
 async function render(destination,size,kind,background=false,round=false){
   const mask=fs.readFileSync(path.join(base,(kind==='word'?'logo':'mark')+'-shape.png')).toString('base64');
   const width=kind==='word'?960:size,height=kind==='word'?641:size;
   await p.setViewportSize({width,height});
   await p.setContent('<style>*{box-sizing:border-box}html,body{margin:0;background:transparent}#icon{position:relative;width:'+width+'px;height:'+height+'px;background:'+(background?'#ecc854':'transparent')+';border-radius:'+(round?width*.19:0)+'px;overflow:hidden}#mark{position:absolute;inset:'+(background?'12%':'0')+';background:#22252b;-webkit-mask:url(data:image/png;base64,'+mask+') center/contain no-repeat;mask:url(data:image/png;base64,'+mask+') center/contain no-repeat}</style><div id="icon"><div id="mark"></div></div>');
   await p.screenshot({path:destination,omitBackground:true});
 }
 await render(path.join(base,'mark.png'),512,'mark');await render(path.join(base,'logo.png'),960,'word');
 const icons=path.join(h.root,'assets/icons');
 for(const [name,size]of [['icon-512.png',512],['icon-192.png',192],['favicon-32.png',32],['apple-touch-icon.png',180],['maskable-512.png',512]])await render(path.join(icons,name),size,'mark',true,false);
 fs.copyFileSync(path.join(icons,'icon-512.png'),path.join(h.root,'desktop/build/icon.png'));
 const android=path.join(h.root,'mobile/android/app/src/main/res');
 for(const [density,scale]of [['ldpi',.75],['mdpi',1],['hdpi',1.5],['xhdpi',2],['xxhdpi',3],['xxxhdpi',4]]){
   const dir=path.join(android,'mipmap-'+density);if(!fs.existsSync(dir))continue;
   for(const f of ['ic_launcher.png','ic_launcher_round.png','ic_launcher_foreground.png','ic_launcher_background.png']){
     if(!fs.existsSync(path.join(dir,f)))continue;
     const adaptive=f.includes('foreground')||f.includes('background');
     if(f.includes('background')){
       const n=Math.round(108*scale);await p.setViewportSize({width:n,height:n});await p.setContent('<style>html,body{margin:0;background:#ecc854}</style>');await p.screenshot({path:path.join(dir,f)});
     }else await render(path.join(dir,f),Math.round((adaptive?108:48)*scale),'mark',!adaptive,f.includes('round'));
   }
 }
 console.log('Existing logo masks rendered in launch colours; web, Electron and Android icon assets updated.');
 await p.close();
}finally{await h.close();}
