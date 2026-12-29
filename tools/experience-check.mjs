import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const languages = ['tr', 'en', 'de'];
const preferences = new Map(), root = { lang: 'tr' };
const ctx = {
  App: { prefs: { get: (key, fallback) => preferences.has(key) ? preferences.get(key) : fallback,
    set: (key, value) => preferences.set(key, value) } },
  document: { documentElement: root, querySelectorAll: () => [] },
  console,
};
vm.createContext(ctx);
for (const language of languages) {
  vm.runInContext(fs.readFileSync(new URL('../js/i18n/' + language + '.js', import.meta.url), 'utf8'), ctx);
}
vm.runInContext(fs.readFileSync(new URL('../js/core/i18n.js', import.meta.url), 'utf8'), ctx);

const A = ctx.App;
assert.deepEqual(Object.keys(A.i18n.langs), languages, 'exactly the three supported languages are available');
for (const retired of ['es', 'fr', 'zh', 'hi', 'ar']) assert.ok(!fs.existsSync(new URL('../js/i18n/' + retired + '.js', import.meta.url)), retired + ' pack removed');
for (const language of languages) {
  await A.i18n.setLang(language);
  assert.ok(A.locales[language], language + ' translation catalog loaded');
  assert.equal(typeof A.locales[language]['teacher.entry'], 'string', language + ' has a usable Teacher Mode entry');
  assert.ok(A.L({ en: 'Teacher Mode' }), language + ' can display the teacher route label');
}
await A.i18n.setLang('tr');
assert.deepEqual(Object.keys(A.locales.de).sort(), Object.keys(A.locales.en).sort());
const slots = value => [...value.matchAll(/\{\w+\}/g)].map(match => match[0]).sort();
for (const [key, value] of Object.entries(A.locales.en)) {
  assert.equal(typeof A.locales.de[key], 'string', key);
  assert.ok(A.locales.de[key].length, key);
  assert.deepEqual(slots(A.locales.de[key]), slots(value), key + ' interpolation');
}

let changes = 0;
A.i18n.onChange(() => changes++);
await A.i18n.setLang('de');
assert.equal(A.i18n.locale, 'de-DE');
assert.equal(root.lang, 'de-DE');
assert.equal(preferences.get('lang'), 'de');
assert.equal(A.t('save'), 'Speichern');
assert.equal(A.t('cancel'), 'Abbrechen');
assert.equal(A.i18n.pick('Geri', 'Back'), 'Zurück');
assert.equal(A.i18n.pick(['Kapat', 'Close']), 'Schließen');
assert.equal(A.i18n.pick('Kaynak', 'Original source text'), 'Original source text');
const source = Object.freeze({ tr: 'Türkçe kaynak', en: 'Original source text' });
assert.equal(A.L(source), 'Original source text');
assert.equal(source.tr, 'Türkçe kaynak');
const user = '<script>Save</script>';
assert.equal(A.i18n.format('Item {v0}', { v0: user }), 'Item ' + user, 'user values are not translated or interpreted');
await A.i18n.setLang('en');
assert.equal(A.t('save'), 'Save');
await A.i18n.setLang('tr');
assert.equal(A.t('save'), 'Kaydet');
assert.equal(await A.i18n.setLang('__invalid'), false);
assert.equal(A.i18n.lang, 'tr');
assert.equal(changes, 3);
// Daha önce kaldırılan bir dili seçmiş kullanıcı İngilizceye geçer.
const legacyPrefs = new Map([['lang', 'ar']]);
const legacy = { App: { prefs: { get: (k, f) => legacyPrefs.has(k) ? legacyPrefs.get(k) : f, set: (k, v) => legacyPrefs.set(k, v) } }, document: { documentElement: {}, querySelectorAll: () => [] }, console };
vm.createContext(legacy);
for (const language of languages) vm.runInContext(fs.readFileSync(new URL('../js/i18n/' + language + '.js', import.meta.url), 'utf8'), legacy);
vm.runInContext(fs.readFileSync(new URL('../js/core/i18n.js', import.meta.url), 'utf8'), legacy);
assert.equal(legacy.App.i18n.lang, 'en', 'retired language falls back to English');
assert.equal(legacyPrefs.get('lang'), 'en');
assert.equal(await legacy.App.i18n.setLang('ar'), false, 'retired language cannot be selected');
console.log('Experience: three language catalogs and Teacher Mode labels, complete German key coverage, placeholder integrity, immutable source fallback and safe user interpolation passed.');
