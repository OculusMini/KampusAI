// soru-asistani-check — Soru Asistanı saf mantığı (v1.75): OCR temizliği, şıklar, gerçek kazanım dizininde konu tahmini
import fs from "node:fs"; import vm from "node:vm"; import assert from "node:assert/strict";
const App = { data: {}, utils: {} }; const c = vm.createContext({ App, console, Math });
for (const f of ["js/data/content-index.js", "js/modules/soru-asistani-model.js"]) vm.runInContext(fs.readFileSync(f, "utf8"), c, { filename: f });
const S = App.soruModel, plain = (o) => JSON.parse(JSON.stringify(o));

// Temizlik: satır sonu tireleri, boşluklar, çarpma işareti; anlam değişmez
assert.equal(S.clean("Cismin  kuv-\nveti   kaç  N'dur?\n\n\n\nA) 3 x 4"), "Cismin kuvveti kaç N'dur?\n\nA) 3·4");
assert.equal(S.clean("  "), "");
// Şıklar: sıralı A–E; sözcük içindeki "E)" şık sayılmaz; en az üç şık
const o = S.options("Hangisi asal sayıdır?\nA) 4\nB) 6\nC) 7\nD) 9\nE) 10");
assert.equal(o.stem, "Hangisi asal sayıdır?");
assert.deepEqual(plain(o.choices.map((x) => x.harf + ":" + x.metin)), ["A:4", "B:6", "C:7", "D:9", "E:10"]);
assert.equal(S.options("A) yalnız bir şık").choices.length, 0, "fewer than three choices → no options");
assert.equal(S.options("Satır içi A) bir B) iki C) üç").choices.length, 3, "inline choices");
// Gerçek OCR çıktısı (v175-ui-check görüntüsü): boşluksuz şıklar ve "o,1" diye okunan ondalık
assert.deepEqual(plain(S.options("derişimi kaç M olur?\n\nA)o,1 B)0,2 C)0,4 D)0,5 E)1").choices.map((x) => x.metin)), ["0,1", "0,2", "0,4", "0,5", "1"]);
assert.equal(S.clean("Hız o,5 m/s, oda 20 °C"), "Hız 0,5 m/s, oda 20 °C", "only a lone o before ,digit becomes zero");
// Türkçe sadeleştirme ve kesme işareti
assert.equal(S.fold("Savaşı'nda İVME Çözeltisi"), "savasinda ivme cozeltisi");
assert.ok(!S.tokens("Cismin ivmesi kaçtır? Aşağıdakilerden hangisidir").includes("hangisidir"), "question filler dropped");

// Gerçek müfredat dizini
const outs = [];
for (const [k, v] of Object.entries(App.data.contentIndex)) { const [g, s] = k.split("/"); for (const u of v.u) for (const x of u.outcomes) outs.push({ key: [g, s, u.id, x.id].join("/"), title: x.title.tr, official: x.kazanim?.tr, unit: u.name.tr, subject: s, subjectId: s, grade: g }); }
const idx = S.buildIndex(outs);
const top = (q) => S.matchTopics(q, idx, 3);
const expect = [
  ["Durgun hâlden harekete geçen bir cismin hızı 4 saniyede 20 m/s oluyor. Cismin ivmesi kaç m/s² dir?", "fizik", /[iİ]vme/],
  ["Fotosentez sırasında kloroplastta ışığa bağımlı tepkimelerde aşağıdakilerden hangisi üretilir?", "biyoloji", /fotosentez/i],
  ["0,2 mol NaOH 500 mL suda çözünüyor. Çözeltinin molar derişimi kaçtır?", "kimya", /derişim|molarite/i],
  ["Paragrafta yazarın asıl anlatmak istediği aşağıdakilerden hangisidir?", "edebiyat", /paragraf/i],
  ["f(x) = x³ − 2x fonksiyonunun x = 1 noktasındaki türevi kaçtır?", "matematik", /türev|fonksiyon/i]
];
for (const [q, subject, title] of expect) {
  const r = top(q);
  assert.ok(r.length, "no topic for: " + q);
  assert.equal(r[0].subjectId, subject, q + " → " + r[0].subjectId + " " + r[0].title);
  assert.match(r[0].title, title, q + " → " + r[0].title);
  assert.ok(r[0].words.length >= 1 && r.length <= 3);
}
assert.ok(top("Osmanlı Devleti'nde Tanzimat Fermanı ile getirilen yenilikler hangisidir?").some((x) => /Tanzimat/.test(x.title)), "rare decisive word stays in top 3");
assert.deepEqual(plain(top("hangisidir aşağıdakilerden buna göre")), [], "filler-only text → no guess");
assert.deepEqual(plain(top("")), []);
// Sayısal ipucu: sayı/işaret varsa sayısal dersler öne çıkar
assert.equal(S.numeric("x² + 3x = 10"), true); assert.equal(S.numeric("Yazarın görüşü nedir?"), false);
console.log("Soru Asistanı model: OCR cleanup, A–E choices, Turkish folding and topic guesses on " + outs.length + " real outcomes passed.");

// AAPT expands tur.traineddata.gz inside APKs; native Android must request the raw name.
for (const platform of [{native:false,os:'web'},{native:false,desktop:true,os:'web'},{native:true,os:'android'},{native:true,os:'ios'}]) {
  let options,workers=0;
  const app={platform,utils:{esc:String,uid:()=>'' ,loadScript:async()=>{}},soruModel:{clean:String},i18n:{lang:'tr'},L:String,router:{register(){}}};
  const context=vm.createContext({App:app,URL,location:{href:'https://localhost/'},window:{Tesseract:{createWorker:async(lang,oem,opts)=>{options=opts;workers++;return {recognize:async()=>({data:{text:'test',confidence:99}})};}}}});
  vm.runInContext(fs.readFileSync('js/modules/soru-asistani.js','utf8'),context);
  await app.soruAsistani.recognize({});
  await app.soruAsistani.recognize({});
  assert.equal(workers,1,'reuse OCR worker');
  assert.equal(options.gzip,!(platform.native&&platform.os==='android'));
  assert.equal(options.langPath,'https://localhost/assets/vendor/tesseract');
}
console.log('OCR packaging: raw Android language asset, compressed web/Electron/iOS assets and worker reuse passed.');

// Browsers that cannot compile SIMD must load the actual packaged scalar core.
const fallbackApp = {
  platform: {native:false,desktop:true,os:"web"},
  utils: {esc:String,uid:()=>"",loadScript:async()=>{}},
  soruModel:{clean:String}, i18n:{lang:"tr"}, L:String, router:{register(){}}
};
let scalarCore;
const fallbackContext = vm.createContext({
  App:fallbackApp, URL, location:{href:"app://local/index.html"},
  WebAssembly:{validate:()=>false},
  window:{Tesseract:{createWorker:async (_lang,_oem,options)=>{
    scalarCore = options.corePath;
    return {recognize:async()=>({data:{text:"Cismin ivmesi",confidence:99}})};
  }}}
});
vm.runInContext(fs.readFileSync("js/modules/soru-asistani.js","utf8"), fallbackContext);
assert.equal((await fallbackApp.soruAsistani.recognize({})).text,"Cismin ivmesi");
assert.equal(scalarCore,"app://local/assets/vendor/tesseract/tesseract-core-lstm.js");
assert(fs.existsSync("assets/vendor/tesseract/tesseract-core-lstm.js"));
assert(WebAssembly.validate(fs.readFileSync("assets/vendor/tesseract/tesseract-core-lstm.wasm")));
console.log("OCR compatibility: scalar fallback on browsers without WebAssembly SIMD passed.");
