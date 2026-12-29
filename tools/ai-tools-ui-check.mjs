import assert from 'node:assert/strict';
import path from 'node:path';
import {uiHarness,navigate} from './ui-harness.mjs';
const h=await uiHarness();
try{
  const {page:p}=await h.device();
  await navigate(p,'yanlistan-deneye');
  assert.ok(await p.locator('#view a[href="#/yanlislar"]').count(),'missing ID offers the mistake list');
  await navigate(p,'yanlistan-deneye/nonexistent');
  assert.ok(await p.locator('#view a[href="#/yanlislar"]').count(),'unknown ID offers the mistake list');
  await navigate(p,'');
  const key=await p.evaluate(()=>{
    window.aiToolCalls=0;
    const engine={id:'tools-fixture',kind:'cloud',name:'Fixture',configured:()=>true,prepare:async()=>{},config:()=>({chatModel:'fixture',direct:true}),chat:async o=>{
      const call=++window.aiToolCalls;
      const questions=Array.from({length:6},(_,i)=>({q:'Geçerli soru '+call+'-'+i,options:['Bir','İki','Üç','Dört','Beş'],answer:'2',explain:'Üçüncü seçenek doğrudur.'}));
      const text='```json\n'+JSON.stringify(questions)+'\n```';o.onDelta?.(text,text);return{text};
    }};
    App.engine.engines[engine.id]=engine;App.engine.resolve=async()=>engine;App.engine.fallbackFor=async()=>null;
    return App.learnmap.allOutcomes().find(x=>x.outcome.content || x.outcome.curatedContent).key;
  });
  await navigate(p,'test/'+key);await p.locator('.quiz-finish').waitFor();
  assert.equal(await p.evaluate(()=>aiToolCalls),2,'two six-question calls');
  assert.equal(await p.locator('.msg__error').count(),0);
  for(let i=0;i<10;i++)await p.locator('#qSkip').click();
  await p.locator('.quiz-result').waitFor();
  assert.equal(await p.locator('[data-mistake-lab]').count(),10);
  const saved=await p.evaluate(async()=>(await App.db.getAll('quizzes'))[0]);assert.equal(saved.total,10);
  await p.evaluate(async()=>{await App.mistakes.add({id:'experiment-fixture',key:'10/fizik/u1/k1',label:'10 · Fizik · Hareket',q:'Sabit hızla giden cismin ivmesi nedir?',options:['Sıfır','Hızı kadardır','Her zaman 10'],answer:0,chosen:1,explain:'Hız değişmiyorsa ivme sıfırdır.'});});
  await navigate(p,'yanlistan-deneye/experiment-fixture');
  // The default may be 3D on a GPU-capable Mac; this flow verifies the 2D
  // experiment and journal. Select it explicitly rather than waiting on a hidden canvas.
  const twoD=p.locator('#mistakeLabEngine [data-mode="2d"]');
  if(await twoD.count())await twoD.click();
  await p.locator('#mistakeLabEngine canvas.lab__cv').scrollIntoViewIfNeeded();
  await p.locator('#mistakeLabEngine canvas.lab__cv').waitFor();
  assert.equal(await p.locator('#mistakeLabCheck').isVisible(),false);
  for(const answer of ['İvme sıfır olursa hız sabit kalır.','İvmeyi değiştirdim, ilk hızı sabit tuttum.','Zamanla hızın değiştiğini gözledim.','İvme, hızdaki değişimin zamana oranıdır.']){
    await p.locator('#inquiryAnswer').fill(answer);await p.locator('[data-inquiry-next]').click();
  }
  await p.locator('#mistakeLabRetest').waitFor();
  await p.locator('#mistakeLabRetest input[value="0"]').check();
  await p.locator('#mistakeLabRetest button').click();
  await p.waitForFunction(()=>document.querySelector('#mistakeLabFeedback')?.textContent.includes('doğru'));
  const result=await p.evaluate(async()=>(await App.db.getAll('meta')).find(r=>r.kind==='mistake-lab'));
  assert.equal(result.mistakeId,'experiment-fixture');assert.equal(result.attempts[0].correct,true);
  assert.equal(await p.evaluate(async()=>(await App.db.get('mistakes','experiment-fixture')).mastered),false,'one repeat does not claim mastery');
  await p.evaluate(()=>document.querySelector('#view').scrollTop=0);
  await p.screenshot({path:path.join(h.qa,'mistake-lab-desktop.png'),fullPage:true});
  await navigate(p,'bugun');await navigate(p,'yanlistan-deneye/experiment-fixture');
  await p.locator('#mistakeLabRetest').waitFor();
  await p.setViewportSize({width:390,height:844});
  await p.waitForFunction(()=>document.querySelector('#sidebar').getBoundingClientRect().right<=1);
  await p.evaluate(()=>document.querySelector('#view').scrollTop=0);
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'mobile fits viewport');
  await p.screenshot({path:path.join(h.qa,'mistake-lab-mobile.png'),fullPage:true});
  const callsBefore=await p.evaluate(()=>aiToolCalls);
  assert.equal(callsBefore,2,'experiment learning makes no AI requests');
  await p.evaluate(()=>{App.ai.generate=async()=>{throw new Error('Service unavailable');};});
  const other=await p.evaluate(key=>App.learnmap.allOutcomes().find(x=>(x.outcome.content || x.outcome.curatedContent) && x.key!==key).key,key);
  await navigate(p,'test/'+other);await p.locator('#qRetry').waitFor();
  assert.equal(await p.locator('.msg__error').count(),0,'service outage offers lesson activities');
  assert.ok(await p.locator('a[href="#/konular/'+other+'"]').count());
  assert.deepEqual(h.errors,[]);
  console.log('AI tools UI: real pipeline with root-array/numeric-answer fixtures, 10-question completion, mistake links, exact experiment, four journal steps, retry check, saved history, reopen, mobile layout, zero experiment AI calls and outage study path passed.');
}finally{await h.close();}
