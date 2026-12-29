import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

class AIError extends Error { constructor(code) { super(code); this.code = code; } }
let resolves = 0, prepares = 0, version = 0, fail = false, actualModel = null;
const calls = [], stages = [];
function provider(id) {
  return { id, kind: 'cloud', name: id, configured: () => true,
    config: () => ({ chatModel: id + '-model', visionModel: id + '-model', direct: true }),
    prepare: async () => { prepares++; },
    chat: async o => {
      calls.push({ engine: id, model: o.model, images: o.messages.at(-1).images });
      if (o.signal?.aborted) throw new AIError('aborted');
      if (fail && id === 'first') throw new AIError('busy');
      o.onDelta('Yanıt', 'Yanıt');
      return { text: 'Yanıt', model: actualModel || o.model };
    }
  };
}
const first = provider('first'), backup = provider('backup');
const App = { i18n: { lang: 'tr' }, engine: { AIError, engines: { first, backup },
  selectionVersion: () => version,
  resolve: async () => { resolves++; return first; },
  fallbackFor: async () => fail ? backup : null
} };
const ctx = vm.createContext({ App, Date, AbortController, setTimeout, clearTimeout });
vm.runInContext(fs.readFileSync('js/ai/pipeline.js', 'utf8'), ctx);
const ask = (session, extra = {}) => App.ai.run({ session, text: 'Bir soru', on: { stage: s => stages.push(s) }, ...extra });
const chat = { id: 'chat-1' };
await ask(chat);
assert.equal(resolves, 1); assert.equal(prepares, 1);
assert.deepEqual(stages, ['routing', 'answer']);
stages.length = 0;
await ask(chat, { text: 'Ayrıntılı analiz et ve ispatla' });
assert.equal(resolves, 1); assert.equal(prepares, 1);
assert.deepEqual(stages, ['answer']);
const reopened = JSON.parse(JSON.stringify(chat));
await ask(reopened, { image: { base64: 'photo' } });
assert.equal(resolves, 1); assert.equal(prepares, 1);
assert.deepEqual(Array.from(calls.at(-1).images), ['photo']);
assert.equal(calls.at(-1).model, 'first-model');
await ask({ id: 'chat-2' });
assert.equal(resolves, 2); assert.equal(prepares, 2);
actualModel = 'provider-backup'; await ask(reopened); actualModel = null;
await ask(reopened);
assert.equal(calls.at(-1).model, 'provider-backup');
assert.equal(chat.aiSelection.cfg.chatModel, 'first-model', 'other chats keep their model');
version++; await ask(reopened);
assert.equal(resolves, 3); assert.equal(prepares, 3);
fail = true; await ask(reopened); fail = false;
await ask(reopened);
assert.equal(calls.at(-1).engine, 'backup');
assert.equal(resolves, 3); assert.equal(prepares, 4);
const cancelled = new AbortController(); cancelled.abort();
await assert.rejects(ask(reopened, { signal: cancelled.signal }), e => e.code === 'aborted');
assert.equal(resolves, 3); assert.equal(prepares, 4);
assert.equal(reopened.aiSelection.engine, 'backup');
console.log('Chat selection: one resolve/prepare, complex follow-up, persisted reopen, photo, independent chats, provider and engine fallback, settings change and cancellation passed.');
