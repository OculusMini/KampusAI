import assert from 'node:assert/strict';
import { uiHarness, navigate } from './ui-harness.mjs';
const h = await uiHarness();
try {
  const { page } = await h.device();
  await page.waitForFunction(() => !App.startup.active);
  await page.evaluate(() => {
    window.sessionTest = { resolves: 0, prepares: 0, models: [], stages: [] };
    App.prefs.set('aiUseData', false);
    const engine = { id: 'session-fixture', kind: 'cloud', name: 'Fixture', configured: () => true,
      prepare: async () => { sessionTest.prepares++; await new Promise(r => setTimeout(r, 150)); },
      config: () => ({ chatModel: 'fixture-model', visionModel: 'fixture-model', direct: true }),
      chat: async o => { sessionTest.models.push(o.model); await new Promise(r => setTimeout(r, 350)); o.onDelta('Yanıt', 'Yanıt'); return { text: 'Yanıt', model: o.model }; }
    };
    App.engine.engines[engine.id] = engine;
    App.engine.resolve = async () => { sessionTest.resolves++; return engine; };
    App.engine.status = async () => ({ state: 'ok', missing: [], installed: [], engine, cfg: engine.config() });
    const run = App.ai.run;
    App.ai.run = o => run({ ...o, useData: false, on: { ...o.on, stage: (s, m) => { sessionTest.stages.push(s); o.on.stage(s, m); } } });
  });
  async function send(text, count) {
    await page.locator('#composerInput').fill(text);
    await page.locator('#composer').evaluate(form => form.requestSubmit());
    await page.waitForFunction(n => sessionTest.models.length === n && !App.modules.assistant.isBusy(), count);
  }
  await send('Merhaba', 0);
  await page.locator('.msg').filter({ hasText: 'Bugün ne üzerinde çalışmak istersin?' }).waitFor();
  assert.equal(await page.evaluate(() => sessionTest.resolves), 0, 'greeting skips model selection');
  const route = await page.evaluate(() => location.hash.slice(2));
  await send('Newton yasası nedir?', 1);
  await send('Bana ayrıntılı anlat', 2);
  await navigate(page, 'bugun');
  await navigate(page, '');
  await page.locator('.home').waitFor();
  await send('Yeni sohbet', 3);
  await navigate(page, route);
  await send('Devam edelim', 4);
  const result = await page.evaluate(() => sessionTest);
  assert.equal(result.resolves, 2);
  assert.equal(result.prepares, 2);
  assert.equal(result.stages.filter(s => s === 'routing').length, 2);
  assert.deepEqual(result.models, Array(4).fill('fixture-model'));
  assert.deepEqual(h.errors, []);
  console.log('Chat UI: four messages, two chats, reopened chat, two selections and no repeated routing passed.');
} finally { await h.close(); }
