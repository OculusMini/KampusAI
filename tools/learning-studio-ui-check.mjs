import assert from 'node:assert/strict';
import {uiHarness,navigate} from './ui-harness.mjs';
const h=await uiHarness();
try{
  const {page:p}=await h.device();
  await navigate(p,'araclar');await p.locator('#hubQ').fill('aktarim');assert.equal(await p.locator('.hub-tile[data-r="aktarim"],.hub-tile[data-r="hata-avcisi"]').count(),0,'the removed skill practice is not listed');
  for(const old of ['ogrenme-atolyesi','ogrenme-atolyesi/force/views']){await p.evaluate(h=>{location.hash='#/'+h;},old);await p.waitForFunction(()=>App.router.current().name==='bilim-lab');}
  assert.equal(await p.evaluate(()=>App.hub.TOOLS.some(t=>t[0]==='ogrenme-atolyesi')),false,'workshop is no longer listed');
  const id=await p.evaluate(async()=>{await App.lazy.load('labs');const key=Object.keys(App.labs.LINKS).find(k=>App.labs.LINKS[k].some(x=>x[0]==='newton'));const m={id:'studio-transfer-fixture',key,label:'Force',q:'Başlangıç sorusu',options:['a','b','c','d'],answer:0,explain:'a'};await App.db.put('mistakes',m);return m.id;});
  await navigate(p,'yanlistan-deneye/'+id);
  for(const note of ['Kuvvet artarsa ivme artar.','Kuvveti artırdım, kütleyi sabit tuttum.','İvme artışını gözledim.','İvme net kuvvetle doğru orantılı.']){await p.locator('#inquiryAnswer').fill(note);await p.locator('[data-inquiry-next]').click();}
  await p.locator('#mistakeLabRetest input[value="0"]').check();await p.locator('#mistakeLabRetest button').click();await p.locator('#mistakeLabTransfer form').waitFor();
  assert.ok(!(await p.locator('#mistakeLabTransfer legend').textContent()).includes('Başlangıç sorusu'));await p.locator('#mistakeLabTransfer input[value="0"]').check();await p.locator('#mistakeLabTransfer button').click();await p.locator('#mistakeLabTransfer a').waitFor();const followup=await p.evaluate(async()=> (await App.db.getAll('meta')).find(r=>r.kind==='learning-followup'));assert.ok(followup.dueAt-followup.createdAt===7*86400000);
  await navigate(p,'kalicilik/'+encodeURIComponent(followup.id),'kalicilik/'+followup.id);assert.equal(await p.locator('#retentionForm').count(),0,'cannot answer early');
  await p.evaluate(async id=>{const r=await App.db.get('meta',id);r.dueAt=Date.now()-1000;await App.db.put('meta',r);},followup.id);await navigate(p,'bugun');await p.locator('#view a[href^="#/kalicilik/"]').first().waitFor();await navigate(p,'kalicilik/'+encodeURIComponent(followup.id),'kalicilik/'+followup.id);await p.locator('#retentionForm input[value="1"]').check();await p.locator('#retentionForm button').click();await p.waitForFunction(()=>!document.querySelector('#retentionForm'));assert.ok(await p.locator('#retentionStatus').textContent());
  await navigate(p,'bugun');assert.equal(await p.locator('#view a[href^="#/kalicilik/"]').count(),0);
  for(const width of [320,768,1440]){await p.setViewportSize({width,height:900});await navigate(p,'kalicilik/'+encodeURIComponent(followup.id),'kalicilik/'+followup.id);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'no overflow '+width);}
  await p.screenshot({path:h.qa+'/learning-studio-mobile.png',fullPage:true});
  await p.evaluate(()=>App.i18n.setLang('en'));await navigate(p,'kalicilik');assert.ok((await p.locator('#view').textContent()).trim().length>20);
  assert.equal((await p.evaluate(()=>App.db.getAll('quizzes'))).length,0,'activity records never become quiz results');assert.deepEqual(h.errors,[]);
  console.log('Learning follow-up UI: workshop redirect, transfer, early/due/completed retention, mobile/tablet/desktop and English passed.');
}finally{await h.close();}
