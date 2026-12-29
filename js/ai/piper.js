/* =========================================================
   piper.js — internetsiz doğal Türkçe ses (v1.81)

   Bulut sesi için anahtar ya da internet gerekiyordu; cihaz sesi çoğu bilgisayarda robotik. Kullanıcı bir kez
   indirirse (~63 MB) uzun anlatımlar cihazda üretilen doğal Piper sesiyle okunur; metin cihazdan çıkmaz.
     • Sesler: tr_TR-fahrettin-medium ve tr_TR-fettah-medium (CC0), rhasspy/piper-voices v1.0.0 (Hugging Face).
     • Model IndexedDB'de (kampusai-ses) saklanır; üretim js/ai/piper-worker.js içinde, ana iş parçacığı donmaz.
     • ONNX Runtime ve espeak-ng uygulamayla gelir (assets/vendor/piper, LISANSLAR.md); web sürümünde önbelleğe
       ilk indirmede alınır. Çalışmayan cihazda (WebAssembly SIMD yok) seçenek gösterilmez.
     • 5 dakika kullanılmazsa worker kapatılır (bellek ~250 MB).

   App.piper = { VOICES, supported(), installed(), download(voice, onProgress, signal), remove(), synth(text, { rate }), warm() }
   js/ai/tts.js "yerel" sağlayıcısı bu modülü ilk okumada yükler (App.lazy grubu "piper").
   ========================================================= */
(function () {
  const HF = "https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/";
  const VOICES = {
    fahrettin: { file: "tr/tr_TR/fahrettin/medium/tr_TR-fahrettin-medium.onnx", name: "Fahrettin", mb: 63 },
    fettah: { file: "tr/tr_TR/fettah/medium/tr_TR-fettah-medium.onnx", name: "Fettah", mb: 63 }
  };
  const VENDOR = ["ort.wasm-core.min.js", "ort-wasm-simd.wasm", "piper_phonemize.js", "piper_phonemize.wasm", "piper_phonemize.data"].map((f) => "assets/vendor/piper/" + f);

  /* ---------- Depo ---------- */
  function db() {
    return new Promise((res, rej) => {
      const r = indexedDB.open("kampusai-ses", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("files");
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
  }
  async function tx(mode, fn) {
    const d = await db();
    try {
      return await new Promise((res, rej) => {
        const t = d.transaction("files", mode), req = fn(t.objectStore("files"));
        t.oncomplete = () => res(req && req.result);
        t.onerror = t.onabort = () => rej(t.error || new Error("idb"));
      });
    } finally { d.close(); }
  }
  const getFile = (k) => tx("readonly", (s) => s.get(k));

  /* ---------- Destek ---------- */
  const SIMD = new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11]);
  function supported() {
    try { return typeof Worker === "function" && !!window.indexedDB && typeof WebAssembly === "object" && WebAssembly.validate(SIMD); }
    catch (e) { return false; }
  }
  const installed = () => { const v = String(App.prefs.get("piperVoice", "") || ""); return VOICES[v] ? v : ""; };

  /* ---------- İndirme ---------- */
  async function fetchBytes(url, onBytes, signal, expect) {
    const r = await fetch(url, { signal });
    if (!r.ok) throw Object.assign(new Error("HTTP " + r.status), { code: "http" });
    const total = Number(r.headers.get("content-length")) || expect || 0;
    if (!r.body || !r.body.getReader) { const b = await r.arrayBuffer(); onBytes(b.byteLength, total); return new Uint8Array(b); }
    const reader = r.body.getReader(), parts = [];
    let got = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      parts.push(value); got += value.length; onBytes(got, total);
    }
    const out = new Uint8Array(got);
    let at = 0;
    parts.forEach((p) => { out.set(p, at); at += p.length; });
    return out;
  }
  const nativeDownloads = () => window.Capacitor?.convertFileSrc && window.KampusNative?.voiceDownloadStatus ? window.KampusNative : null;
  async function fetchNativeVoice(native, voice, progress, signal) {
    native.voiceDownloadStart(voice);
    for (;;) {
      if (signal.aborted) throw new DOMException("Download cancelled", "AbortError");
      const state = JSON.parse(native.voiceDownloadStatus());
      if (state.voice !== voice || state.phase === "error" || state.phase === "idle") throw new Error("voice download");
      if (state.phase === "ready") {
        const local = window.Capacitor.convertFileSrc;
        const [config, model] = await Promise.all([
          fetchBytes(local(state.config), () => {}, signal),
          fetchBytes(local(state.model), () => {}, signal),
        ]);
        return { config: JSON.parse(new TextDecoder().decode(config)), model };
      }
      progress(state.total > 0 ? Math.max(0, Math.min(0.99, state.bytes / state.total)) : 0);
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }

  /** Sesi indirir ve saklar. onProgress(0..1) */
  async function download(voice, onProgress, outer) {
    const ctrl=new AbortController(), signal=ctrl.signal;
    const abort=()=>ctrl.abort();
    if(outer?.aborted)abort();else outer?.addEventListener("abort",abort,{once:true});
    const native = nativeDownloads();
    const timer = native ? null : setTimeout(abort, 5 * 60000);
    try { return await downloadVoice(voice, onProgress, signal, native); }
    finally {
      if (native && outer?.aborted && native.voiceDownloadPending() === voice) native.voiceDownloadClear();
      clearTimeout(timer);
      outer?.removeEventListener("abort", abort);
    }
  }
  async function downloadVoice(voice, onProgress, signal, native) {
    const v = VOICES[voice];
    if (!v) throw new Error("voice");
    const prog = onProgress || (() => {});
    // Uygulamanın kendi motor dosyaları: web sürümünde çevrimdışı önbelleğe girsin (yüklü sürümde zaten yerel)
    await Promise.all(VENDOR.map((u) => fetch(u, { signal }).then((r) => { if (!r.ok) throw new Error(u + " " + r.status); return r.arrayBuffer(); })));
    let config, model;
    if (native) ({ config, model } = await fetchNativeVoice(native, voice, prog, signal));
    else {
      config = JSON.parse(new TextDecoder().decode(await fetchBytes(HF + v.file + ".json", () => {}, signal)));
      model = await fetchBytes(HF + v.file, (got, total) => prog(total ? Math.min(0.99, got / total) : 0), signal, v.mb * 1048576);
    }
    if (model.length < 1000000 || !config.audio) throw Object.assign(new Error("model"), { code: "model" });
    try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch (e) { /* isteğe bağlı */ }
    await tx("readwrite", (s) => s.put({ voice, config, model: new Blob([model]), bytes: model.length, at: new Date().toISOString() }, "voice"));
    App.prefs.set("piperVoice", voice);
    App.prefs.set("piperBytes", model.length);
    if (native?.voiceDownloadPending() === voice) native.voiceDownloadClear();
    stopWorker();
    prog(1);
    return { voice, bytes: model.length };
  }
  async function remove() {
    stopWorker();
    try { await tx("readwrite", (s) => s.delete("voice")); } catch (e) { /* depo yok */ }
    App.prefs.set("piperVoice", "");
    App.prefs.set("piperBytes", 0);
  }

  /* ---------- Üretim ---------- */
  const INIT_MS = 45000, SYNTH_MS = 60000;
  const failure = (code, message) => Object.assign(new Error(message || code), {code});
  let worker = null, ready = null, seq = 0, idle = 0, initReject = null;
  const waiting = new Map();
  function stopWorker(reason) {
    const error = reason || failure("aborted", "stopped");
    clearTimeout(idle);
    const old=worker; worker=null; ready=null;
    if(old) old.terminate();
    const reject=initReject;initReject=null;if(reject)reject(error);
    for(const w of waiting.values()) w.reject(error);
    waiting.clear();
    clearTimeout(idle);
  }
  function waitFor(promise, signal) {
    if(signal?.aborted)return Promise.reject(failure("aborted"));
    if(!signal)return promise;
    return new Promise((resolve,reject)=>{
      const abort=()=>{cleanup();reject(failure("aborted"));};
      const cleanup=()=>signal.removeEventListener("abort",abort);
      signal.addEventListener("abort",abort,{once:true});
      promise.then(value=>{cleanup();resolve(value);},error=>{cleanup();reject(error);});
    });
  }
  function ensure() {
    if (ready) return ready;
    let timer;
    const task = new Promise((resolve,reject)=>{
      initReject=reject;
      timer=setTimeout(()=>stopWorker(failure("timeout","Voice engine startup timed out")),INIT_MS);
      (async()=>{
        const rec=await getFile("voice");
        if(!rec?.model){App.prefs.set("piperVoice","");throw failure("missing","not installed");}
        const model=await rec.model.arrayBuffer();
        // An earlier startup may have been cancelled while IndexedDB was responding.
        if(initReject!==reject)return;
        const current=new Worker("js/ai/piper-worker.js"); worker=current;
        current.onmessage=e=>{
          if(worker!==current)return;
          const m=e.data || {};
          if(m.op==="ready") {clearTimeout(timer);initReject=null;idle=setTimeout(()=>{if(!waiting.size)stopWorker();},5*60000);resolve();}
          else if(m.op==="error" && m.id==null) stopWorker(failure("engine",m.message));
          else if(m.id!=null && waiting.has(m.id)){
            const w=waiting.get(m.id);waiting.delete(m.id);
            if(m.op==="audio" && m.pcm?.length && Number.isFinite(m.rate) && m.rate>0) w.resolve({pcm:m.pcm,rate:m.rate});
            else w.reject(failure("engine",m.message || "Invalid audio"));
          }
        };
        current.onerror=e=>{if(worker===current)stopWorker(failure("engine",e.message || "worker"));};
        current.onmessageerror=()=>{if(worker===current)stopWorker(failure("engine","Invalid worker message"));};
        current.postMessage({op:"init",model,config:rec.config},[model]);
      })().catch(error=>{if(initReject===reject)stopWorker(error);});
    });
    ready=task;
    task.catch(()=>{}).finally(()=>clearTimeout(timer));
    return task;
  }
  /** Every request settles on completion, startup failure, crash, cancellation or deadline. */
  async function synth(text, o) {
    o ||= {};
    if(o.signal?.aborted)throw failure("aborted");
    await waitFor(ensure(),o.signal);
    if(o.signal?.aborted)throw failure("aborted");
    clearTimeout(idle);
    const id=++seq;
    return new Promise((resolve,reject)=>{
      let timer;
      const cleanup=()=>{clearTimeout(timer);o.signal?.removeEventListener("abort",abort);clearTimeout(idle);idle=setTimeout(()=>{if(!waiting.size)stopWorker();},5*60000);};
      const abort=()=>{
        const w=waiting.get(id);if(!w)return;
        waiting.delete(id);w.reject(failure("aborted"));
        if(!waiting.size)stopWorker();
      };
      waiting.set(id,{resolve:value=>{cleanup();resolve(value);},reject:error=>{cleanup();reject(error);}});
      timer=setTimeout(()=>stopWorker(failure("timeout","Voice synthesis timed out")),SYNTH_MS);
      o.signal?.addEventListener("abort",abort,{once:true});
      try {worker.postMessage({op:"synth",id,text:String(text || ""),rate:Number(o.rate)||1});}
      catch(error){stopWorker(failure("engine",error.message));}
    });
  }
  /** İlk cümle beklemesin: model ve motor arka planda hazırlanır */
  const warm = () => (installed() ? ensure().catch(() => {}) : Promise.resolve());

  App.piper = { VOICES, supported, installed, download, remove, synth, warm };
})();
