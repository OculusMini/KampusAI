/* =========================================================
   piper-worker.js — internetsiz doğal sesi üreten Web Worker (v1.81)

   Ana iş parçacığını bloklamadan metni sese çevirir:
     1) espeak-ng (piper-phonemize, WebAssembly) metni fonem kimliklerine çevirir
     2) ONNX Runtime Web, indirilen Piper ses modelini (VITS) çalıştırır → 22 050 Hz ham ses
   Mesajlar:
     → { op: "init", model: ArrayBuffer, config }      ← { op: "ready" } | { op: "error", message }
     → { op: "synth", id, text, rate }                ← { op: "audio", id, pcm: Float32Array, rate } | { op: "error", id, message }
   Model ana iş parçacığında IndexedDB'den okunup buraya aktarılır; bu dosya ağa çıkmaz
   (yalnız uygulamanın kendi assets/vendor/piper dosyalarını okur).
   ========================================================= */
/* global ort, createPiperPhonemize */
const BASE = new URL("../../assets/vendor/piper/", self.location.href).href;
importScripts(BASE + "ort.wasm-core.min.js", BASE + "piper_phonemize.js");
ort.env.wasm.numThreads = 1;
ort.env.wasm.proxy = false;
ort.env.wasm.wasmPaths = BASE;

/** onnxruntime (importScripts ile gelir) @type {any} */
const runtime = /** @type {any} */ (self).ort;
const reply = /** @type {(message: any, transfer?: Transferable[]) => void} */ (/** @type {any} */ (self.postMessage.bind(self)));
let session = null, config = null, phon = null;

/** espeak-ng her çağrıda yeni bir örnekle çalışır (ana işlevi bir kez çağrılabilir); derlenmiş modül ve veri önbellekte */
async function phonemeIds(text) {
  if (!phon) {
    const [wasm, data] = await Promise.all(["piper_phonemize.wasm", "piper_phonemize.data"].map((f) => fetch(BASE + f).then((r) => {
      if (!r.ok) throw new Error(f + " " + r.status);
      return r.arrayBuffer();
    })));
    phon = { module: await WebAssembly.compile(wasm), data };
  }
  let /** @type {number[] | null} */ ids = null, err = "";
  const m = await createPiperPhonemize({
    instantiateWasm: (imports, done) => { WebAssembly.instantiate(phon.module, imports).then((inst) => done(inst, phon.module)); return {}; },
    getPreloadedPackage: () => phon.data.slice(0),
    locateFile: (f) => BASE + f,
    print: (line) => { try { ids = JSON.parse(line).phoneme_ids; } catch (e) { /* başka çıktı */ } },
    printErr: (line) => { err = line; }
  });
  m.callMain(["-l", (config.espeak && config.espeak.voice) || "tr", "--input", JSON.stringify([{ text }]), "--espeak_data", "/espeak-ng-data"]);
  const result = /** @type {number[] | null} */ (ids);
  if (!Array.isArray(result) || !result.length) throw new Error("phonemize " + err);
  return result;
}

async function synth(text, rate) {
  const ids = await phonemeIds(text), inf = config.inference || {};
  const feeds = {
    input: new runtime.Tensor("int64", BigInt64Array.from(ids, (x) => BigInt(x)), [1, ids.length]),
    input_lengths: new runtime.Tensor("int64", BigInt64Array.from([BigInt(ids.length)]), [1]),
    scales: new runtime.Tensor("float32", Float32Array.from([inf.noise_scale != null ? inf.noise_scale : 0.667,
      (inf.length_scale != null ? inf.length_scale : 1) / Math.max(0.5, Math.min(2, rate || 1)), inf.noise_w != null ? inf.noise_w : 0.8]), [3])
  };
  if (config.num_speakers > 1) feeds.sid = new runtime.Tensor("int64", BigInt64Array.from([0n]), [1]);
  const out = await session.run(feeds);
  return Float32Array.from(out.output.data);
}

let queue = Promise.resolve();
self.onmessage = (e) => {
  const msg = e.data || {};
  if (msg.op === "init") {
    queue = queue.then(async () => {
      try {
        config = msg.config;
        session = await runtime.InferenceSession.create(new Uint8Array(msg.model), { executionProviders: ["wasm"], graphOptimizationLevel: "all" });
        self.postMessage({ op: "ready" });
      } catch (err) { self.postMessage({ op: "error", message: String(err && err.message || err) }); }
    });
  } else if (msg.op === "synth") {
    // Cümleler sırayla üretilir; bir istek hata verirse sonrakiler sürer
    queue = queue.then(async () => {
      try {
        if (!session) throw new Error("not ready");
        const pcm = await synth(String(msg.text || ""), msg.rate);
        reply({ op: "audio", id: msg.id, pcm, rate: (config.audio && config.audio.sample_rate) || 22050 }, [pcm.buffer]);
      } catch (err) { self.postMessage({ op: "error", id: msg.id, message: String(err && err.message || err) }); }
    });
  }
};
