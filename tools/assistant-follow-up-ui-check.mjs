
import assert from 'node:assert/strict';
import { navigate, uiHarness } from './ui-harness.mjs';
const h = await uiHarness();
const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLbtAAAAABJRU5ErkJggg==';
try {
  const { page } = await h.device();
  await page.evaluate(async png => {
    App.startup.dismiss(); App.i18n.setLang('tr'); App.prefs.set('aiMode','local');
    const now = new Date().toISOString(), chat = {
      id:'chat-follow-fixture', title:'Synthetic fixture', createdAt:now, updatedAt:now,
      messages:[
        {id:'question-original',role:'user',text:'İlk soru: kuvvet ile ivme ilişkisi?',transcription:'Fotoğraf metni: m=4 kg',image:png},
        {id:'solution-original',role:'assistant',text:'İlk çözüm: 3. adımda F = m × a kullanılır.'},
        {id:'question-unrelated',role:'user',text:'SECRET_UNRELATED_HISTORY',image:png},
        {id:'solution-unrelated',role:'assistant',text:'SECRET_UNRELATED_REPLY'},
      ],
    };
    await App.db.put('chats',chat);
    window.followFixture={requests:[],runs:[],fallbackCalls:0,failNext:false,contributions:0};
    const engine={id:'local',kind:'local',name:'Fixture',configured:()=>true,prepare:async()=>{},
      config:()=>({chatModel:'fixture-model-with-a-very-long-name-that-must-fit',visionModel:'fixture',direct:true}),
      chat:async o=>{
        followFixture.requests.push(o.messages);
        if(followFixture.failNext){followFixture.failNext=false;throw new App.engine.AIError('offline');}
        const text='Takip yanıtı '+followFixture.requests.length;
        o.onDelta(text,text);return {text,model:'fixture'};
      }
    };
    App.engine.engines.local=engine;
    App.engine.resolve=async()=>engine;
    App.engine.status=async()=>({state:'ok',engine,cfg:engine.config(),missing:[],installed:[]});
    // If a contextual request tries to transfer a locally failed request to cloud, make it observable.
    App.engine.fallbackFor=async()=>{followFixture.fallbackCalls++;return null;};
    App.trainingContributions={...App.trainingContributions,capture:()=>followFixture.contributions++};
    const run=App.ai.run;
    App.ai.run=o=>{followFixture.runs.push({followUp:o.followUp,useData:o.useData,photo:!!o.image});return run(o);};
  },png);
  await navigate(page,'sohbet/chat-follow-fixture');
  const composer=page.locator('#composer');
  const chooser=composer.locator('[data-act="options"]');
  const model=composer.locator('[data-act="model"]');
  const overlay=composer.locator('.composer__context');
  const input=composer.locator('#composerInput');
  const send=composer.locator('button[type=submit]');
  const tools=composer.locator('#composerOptions button');
  const source=page.locator('[data-act="follow-up"][data-mid="solution-original"]');
  const waitSent=async (question,n)=>{
    await input.fill(question); await send.click();
    await page.waitForFunction(n=>window.followFixture.requests.length===n && !App.modules.assistant.isBusy(),n);
  };
  for(const width of [320,374,430]){
    await page.setViewportSize({width,height:880});
    assert.ok(await chooser.isVisible());assert.equal(await model.isVisible(),false);
    assert.match((await model.getAttribute('aria-label')),/Model seç/);
    assert.equal(await chooser.getAttribute('aria-expanded'),'false');
    assert.ok(await input.isVisible()); assert.ok(await send.isVisible());
    assert.equal(await tools.first().isVisible(),false);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await chooser.focus();await page.keyboard.press('Enter');
    assert.equal(await chooser.getAttribute('aria-expanded'),'true');
    assert.deepEqual(await tools.evaluateAll(all=>all.map(b=>[b.dataset.act,Math.round(b.getBoundingClientRect().height)])),
      [['attach',44],['voice',44],['data',44],['socratic',44],['model',44]]);
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(()=>document.activeElement.dataset.act),'attach');
    await page.keyboard.press('Escape');
    assert.equal(await chooser.getAttribute('aria-expanded'),'false');
    assert.equal(await page.evaluate(()=>document.activeElement.dataset.act),'options');
  }
  await page.setViewportSize({width:1264,height:920});
  assert.ok(await chooser.isVisible());assert.equal(await model.isVisible(),false);
  assert.ok((await composer.boundingBox()).height<=62,'one quiet row until the options are opened');
  await chooser.click();
  assert.equal(await tools.evaluateAll(all=>all.every(b=>b.getBoundingClientRect().width>0)),true);
  assert.ok(await model.isVisible());await chooser.click();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await page.setViewportSize({width:374,height:880});
  await source.click();assert.ok(await overlay.isVisible());
  assert.match(await input.getAttribute('placeholder'),/çözüm hakkında/);
  assert.equal(await page.evaluate(()=>document.activeElement.id),'composerInput');
  await composer.locator('[data-act="clear-follow-up"]').click();
  assert.equal(await overlay.isVisible(),false);
  await source.click();
  await chooser.click();
  const useData=composer.locator('[data-act="data"]');
  if(await useData.getAttribute('aria-pressed')!=='true')await useData.click();
  await chooser.click();
  await waitSent('3. adımda o formülü neden kullandık?',1);
  assert.equal(await overlay.isVisible(),false);
  const first=await page.evaluate(()=>followFixture);
  assert.deepEqual(first.runs[0],{followUp:true,useData:false,photo:false});
  assert.match(first.requests[0][0].content,/single question and solution/);
  assert.deepEqual(first.requests[0].slice(1).map(x=>x.role),['user','assistant','user']);
  assert.match(first.requests[0][1].content,/Fotoğraf metni: m=4 kg/);
  assert.match(first.requests[0][2].content,/3\. adımda F/);
  assert.ok(!JSON.stringify(first.requests[0]).match(/SECRET_UNRELATED|base64|iVBOR/));
  assert.equal(first.contributions,0);
  await page.waitForFunction(async()=> (await App.db.get('chats','chat-follow-fixture')).messages.some(m=>m.followUpFor==='solution-original'));
  const newAnswer=page.locator('.msg--ai').filter({hasText:'Takip yanıtı 1'}).locator('[data-act="follow-up"]');
  await newAnswer.click();
  await page.evaluate(()=>{followFixture.failNext=true;});
  await waitSent('Şu işlemi daha basit anlatır mısın?',2);
  await page.locator('.msg--ai').last().locator('[data-act="retry"]').click();
  await page.waitForFunction(()=>followFixture.requests.length===3&&!App.modules.assistant.isBusy());
  const retry=await page.evaluate(()=>followFixture);
  assert.equal(retry.fallbackCalls,0);
  assert.deepEqual(retry.requests[1].slice(1),retry.requests[2].slice(1));
  assert.match(retry.requests[2][1].content,/İlk soru/);
  assert.match(retry.requests[2][2].content,/Takip yanıtı 1/);
  assert.ok(!JSON.stringify(retry.requests).match(/SECRET_UNRELATED|base64|iVBOR/));
  assert.deepEqual(h.errors,[]);
  console.log(h.engineName+': 320/374/430 px collapsed and keyboard-accessible tools, desktop controls, anchored follow-up, original OCR text without images or unrelated history, local-only error and same-context retry passed.');
} finally { await h.close(); }
