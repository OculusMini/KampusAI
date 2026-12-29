import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {uiHarness,navigate} from './ui-harness.mjs';
const h=await uiHarness(),results=[];
try{
  const {page:p}=await h.device();
  await p.evaluate(()=>{App.startup.dismiss();App.appearance.update({palette:'teal',atmosphere:'ice',style:'glass'});});   // cam görünüm artık isteğe bağlı bir stil
  const style=sel=>p.locator(sel).first().evaluate(el=>{const s=getComputedStyle(el);return{blur:s.backdropFilter||s.webkitBackdropFilter,bg:s.backgroundColor,image:s.backgroundImage,border:s.borderTopWidth,shadow:s.boxShadow};});
  for(const theme of ['dark','light']){
    await p.evaluate(t=>App.theme.set(t),theme);
    for(const [name,width,height] of [['phone-small',320,740],['iphone',390,844],['android',412,915],['tablet',820,1180],['laptop',1024,768],['desktop',1440,1000]]){
      await p.setViewportSize({width,height});
      await p.evaluate(width=>window.__nativeInsets(width<=412?{top:28,bottom:24}:{}),width);
      for(const route of ['','bugun','araclar','konular/9/fizik/u1/k1','bilim-lab','notlar']){
        await navigate(p,route);
        await p.waitForFunction(()=>!document.querySelector('#app').classList.contains('is-menu-open'));
        assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),theme+' '+name+' '+route+' viewport');
        const geometry=await p.locator('#view').evaluate(el=>({w:el.clientWidth,s:el.scrollWidth}));
        assert.ok(geometry.s<=geometry.w+2,theme+' '+name+' '+route+' view '+JSON.stringify(geometry));
        results.push({theme,name,width,route});
      }
      await navigate(p,'');
      const blur=(await style('#composer')).blur;
      if(width<=860) assert.equal(blur,'none','mobile composer avoids blur layers at '+width);
      else assert.match(blur,/^(?:none|blur\(14px\))$/,'bounded desktop blur');
      if(width<=820){
        const box=await p.locator('.tabbar').boundingBox();
        assert.ok(box.x>=-1 && box.width>=width-2 && box.x+box.width<=width+1,'edge-aligned tabbar');
        assert.equal(await p.locator('.tabbar a').count(),5);
        assert.ok(box.y+box.height<=height-(width<=412?24:0)+1,'native bottom inset');
      }
      await p.screenshot({path:path.join(h.qa,'glass-ui-'+theme+'-'+name+'.png'),animations:'disabled'});
    }
  }
  await p.setViewportSize({width:1440,height:1000});
  await p.evaluate(()=>window.__nativeInsets({}));
  assert.match((await style('#sidebar')).blur,/16px/);
  await navigate(p,'araclar');
  assert.equal((await style('.hub-tile')).blur,'none');
  assert.match((await style('.hub-tile')).image,/gradient/);
  await p.evaluate(()=>App.modules.aiSettings.open());await p.locator('.ais-dialog').waitFor();
  assert.match((await style('.ais-dialog')).blur,/16px/);
  await p.screenshot({path:path.join(h.qa,'glass-ui-ai-settings.png'),animations:'disabled'});
  await p.locator('.modal-backdrop [data-close]').last().click();
  await p.evaluate(()=>document.querySelector('#app').classList.add('is-collapsed'));
  await p.waitForFunction(()=>document.querySelector('#sidebar').getBoundingClientRect().width<=78);
  assert.ok(await p.locator('#sidebar .nav__item').evaluateAll(els=>els.filter(e=>e.checkVisibility()).every(e=>{const s=e.querySelector('.ico')?.getBoundingClientRect(),r=e.getBoundingClientRect();return !s||s.width>=18&&s.left>=r.left-1&&s.right<=r.right+1;})));
  await p.screenshot({path:path.join(h.qa,'glass-ui-icon-rail.png'),animations:'disabled'});
  await p.evaluate(()=>document.querySelector('#app').classList.remove('is-collapsed'));
  await p.evaluate(()=>{document.documentElement.dataset.uiBlur='off';});
  assert.equal((await style('#sidebar')).blur,'none');
  await p.evaluate(()=>{document.documentElement.dataset.uiBlur='normal';document.documentElement.classList.add('lite');});
  assert.equal((await style('#sidebar')).blur,'none');
  assert.ok(!/rgba\([^)]*,\s*0\./.test((await style('#sidebar')).bg),'opaque low-power fallback');
  await p.evaluate(()=>{document.documentElement.classList.remove('lite');document.documentElement.setAttribute('data-a11y-contrast','');});
  assert.equal((await style('#sidebar')).blur,'none');assert.equal((await style('.hub-tile')).image,'none');
  await p.evaluate(()=>document.documentElement.removeAttribute('data-a11y-contrast'));
  await p.evaluate(()=>App.appearance.update({shadows:false}));
  await p.waitForFunction(()=>getComputedStyle(document.querySelector('.hub-tile')).boxShadow==='none');
  assert.equal((await style('.hub-tile')).shadow,'none');
  await p.evaluate(()=>App.appearance.update({shadows:true,style:'clean'}));
  assert.equal((await style('.hub-tile')).image,'none','alternate user style retained');
  await p.evaluate(()=>App.appearance.reload());
  await p.emulateMedia({reducedMotion:'reduce'});
  await p.waitForFunction(()=>App.motion.reduced());
  assert.deepEqual(h.errors,[]);
  fs.writeFileSync(path.join(h.qa,'glass-ui-platform-report.json'),JSON.stringify({engine:h.engineName,layouts:results,blurLayers:'navigation and overlays only',nativeInsets:true,contrast:true,lowPower:true,preferences:true,errors:h.errors},null,2));
  console.log('Glass UI: '+results.length+' light/dark layouts, 6 viewport sizes, mobile safe areas, floating tabs, menus, overlays, icon rail, no content blur, low-power/contrast/reduced-motion fallbacks and personal preferences passed.');
}finally{await h.close();}
