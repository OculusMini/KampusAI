# İnternetsiz doğal ses — üçüncü taraf bileşenler

| Dosya | Kaynak | Lisans |
|---|---|---|
| ort.wasm-core.min.js, ort-wasm-simd.wasm | ONNX Runtime Web 1.18.0 — https://github.com/microsoft/onnxruntime | MIT |
| piper_phonemize.js, .wasm | piper-phonemize — https://github.com/rhasspy/piper-phonemize, WebAssembly derlemesi @diffusionstudio/piper-wasm 1.0.0 | MIT |
| piper_phonemize.wasm, .data (espeak-ng ve verisi) | espeak-ng — https://github.com/espeak-ng/espeak-ng | GPL-3.0-or-later; kaynak kod bağlantıdadır |
| Ses modelleri (kullanıcı isteyince indirilir, pakette yok) | Piper sesleri tr_TR-fahrettin-medium, tr_TR-fettah-medium — https://huggingface.co/rhasspy/piper-voices (v1.0.0), veri: https://github.com/NabuCasa/voice-datasets | CC0 |

espeak-ng ayrı bir program olarak bir Web Worker içinde, komut satırı arayüzüyle çalıştırılır; metni fonemlere çevirir.
piper_phonemize.data yalnız Türkçe ve İngilizce sözlükleri içerecek biçimde kırpılmıştır (tools/piper-vendor.mjs).
