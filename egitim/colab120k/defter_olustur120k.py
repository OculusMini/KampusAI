"""KampusAI_120K_Egitim.ipynb üreticisi (Adım 1'de iskelet; Adım 10'da son hâli ve paketle birlikte yazılır).

python defter_olustur120k.py  →  veri/v120k/paket/KampusAI_120K_Egitim.ipynb
"""
import json

import ortak120k as O

HUCRELER = []


def md(t):
    HUCRELER.append({"cell_type": "markdown", "metadata": {}, "source": t.strip("\n").splitlines(keepends=True)})


def kod(t):
    HUCRELER.append({"cell_type": "code", "metadata": {}, "execution_count": None, "outputs": [],
                     "source": t.strip("\n").splitlines(keepends=True)})


md(r"""
# KampüsAI — Qwen3.5-4B · 120K Türkçe (Maarif) ince ayar defteri

**Kullanım:** Drive'da `MyDrive/KampusAI-120K/` klasörüne `KampusAI-120K-veri.zip` ve `MANIFEST.sha256.json` dosyalarını yükleyin →
Çalışma zamanı türü: **L4** (önerilen) ya da A100 → **Çalışma zamanı › Tümünü çalıştır**.
Bağlantı koparsa defteri yeniden açıp yine *Tümünü çalıştır* deyin: kurulum ve ZIP atlanır, değerlendirmeler önbellekten,
eğitim Drive'daki son ara kayıttan devam eder.

| Aşama | Ne yapar |
|---|---|
| 1–5 | GPU profili, kurulum, ZIP + SHA-256 denetimi, model |
| 6–7 | **Önce** değerlendirme (eğitilmemiş model): hızlı 20 · sınav 220 · görülmemiş şablon testi · bilgi yoklama · davranış |
| 8–10 | Veri (ders tabakalı serpiştirme, yalnızca yanıt kaybı) · LoRA · eğitim (**her 25 adımda kayıp**, Drive'a `loss_history.csv`, canlı Train/Eval grafiği, aşırı öğrenme izleyicisi, erken durdurma) |
| 11–13 | **Sonra** değerlendirme · kafa kafaya tablo · McNemar · kapı K1–K6 |
| 14–16 | 16-bit birleştirme (`kampusai-v1-16bit`, 50K zinciri için) · Q4_K_M GGUF + mmproj testi · GGUF kafa kafaya · kapı kararı |

**Değiştirme kapısı (hepsi):** K1 hızlı 20 ≥ 17/20 · K2 sınav 220'de temelden kesin yüksek ve ≥ 187/220 · K3 görülmemiş şablon testinde
yeni > temel (McNemar p < 0,05) · K4 hiçbir derste gerileme yok · K5 GGUF'ta da yeni > temel · K6 aşırı öğrenme uyarısı yok.
""")

kod(r"""
#@title 1) Ayarlar
DRIVE_KLASOR   = "/content/drive/MyDrive/KampusAI-120K"
VERI_ZIP       = "KampusAI-120K-veri.zip"
MODEL_ADI      = "unsloth/Qwen3.5-4B"        # uygulamadaki unsloth/Qwen3.5-4B-GGUF ile aynı model (sonradan eğitilmiş)
YEDEK_MODEL    = "Qwen/Qwen3.5-4B"
GGUF_DEPO      = "unsloth/Qwen3.5-4B-GGUF"   # temel Q4_K_M ve mmproj-F16 (görme katmanları dondurulduğu için değişmez)
LORA_R, LORA_ALPHA, LORA_DROPOUT = 16, 32, 0.05
OGRENME_HIZI, AGIRLIK_CURUMESI, ISINMA = 1e-4, 0.05, 0.05
EPOCH          = 1                            # 2. epoch yalnızca 10. hücredeki koşul sağlanırsa
MAX_UZUNLUK    = 2048
KAYIP_ADIMI    = 25                           # eğitim kaybı her 25 adımda yazılır
DEGER_ADIMI    = 200                          # doğrulama kaybı + ara kayıt sıklığı
ERKEN_DURDURMA = 4
NEFTUNE        = 5                            # desteklenmezse otomatik kapanır
DOGRULAMA_ALT  = 1200                         # sık değerlendirme için sabit, tabakalı doğrulama alt kümesi
TEST_DERS_BASI = 200                          # görülmemiş şablon testinden ders başına soru (4.000'in tamamı: None)
FARK_ESIGI     = 0.25                         # eval − train(üstel ort.) bu değeri aşarsa uyarı
TOHUM          = 3407
""")

kod(r"""
#@title 2) Drive'ı bağla, ekran kartını kontrol et
import os, json, glob, time, math, re, shutil, hashlib, subprocess, random, collections, csv
from google.colab import drive
drive.mount("/content/drive")
os.makedirs(DRIVE_KLASOR, exist_ok=True)
for alt in ("kayit", "sonuclar", "cikti", "ckpt"):
    os.makedirs(f"{DRIVE_KLASOR}/{alt}", exist_ok=True)
gpu = subprocess.run(["nvidia-smi", "--query-gpu=name,memory.total", "--format=csv,noheader"], capture_output=True, text=True).stdout.strip()
print("GPU:", gpu or "YOK")
if not gpu:
    raise SystemExit("GPU yok: Çalışma zamanı › Çalışma zamanı türünü değiştir › L4 (veya A100).")
BF16, DORT_BIT = True, False
if "A100" in gpu or "H100" in gpu:
    BATCH, BIRIKTIRME, URETIM_BATCH = 8, 4, 48
elif "L4" in gpu or "A10" in gpu:
    BATCH, BIRIKTIRME, URETIM_BATCH = 4, 8, 32
else:                                          # T4 vb.: 4-bit QLoRA + fp16
    BATCH, BIRIKTIRME, URETIM_BATCH, BF16, DORT_BIT = 2, 16, 8, False, True
    print("UYARI: Bu kart yavaş; L4 veya A100 önerilir. 4-bit QLoRA ve fp16 ile devam ediliyor.")
print(f"Etkin batch {BATCH}×{BIRIKTIRME} = {BATCH * BIRIKTIRME} · bf16={BF16} · 4-bit={DORT_BIT}")
print(f"Drive boş alan: {shutil.disk_usage(DRIVE_KLASOR).free / 2**30:.1f} GB (en az ~25 GB gerekir: ara kayıtlar + 16-bit model + GGUF)")
""")

kod(r"""
#@title 3) Kütüphaneleri kur (ilk seferde ~3-5 dk)
import importlib.util
if importlib.util.find_spec("unsloth") is None:
    !pip install -q --upgrade pip
    !pip install -q unsloth
    !pip install -q --upgrade unsloth_zoo
    !pip install -q hf_transfer pillow matplotlib scipy
os.environ["HF_HUB_ENABLE_HF_TRANSFER"] = "1"
from transformers import AutoConfig
try:
    AutoConfig.from_pretrained(MODEL_ADI)
    print("transformers Qwen3.5'i tanıyor. ✔")
except Exception as e:
    print("transformers Qwen3.5'i tanımadı:", repr(e)[:200])
    !pip install -q --upgrade "git+https://github.com/huggingface/transformers"
    print("\n>>> Oturum yeniden başlatılıyor. Bağlantı gelince yine 'Tümünü çalıştır' deyin. <<<")
    os.kill(os.getpid(), 9)
import transformers, trl
print("transformers", transformers.__version__, "· trl", trl.__version__)
""")

kod(r"""
#@title 4) Veriyi Drive'dan al, SHA-256 ile denetle, aç
VERI = "/content/v120k"
def sha256(yol):
    h = hashlib.sha256()
    with open(yol, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()
MANIFEST = json.load(open(f"{DRIVE_KLASOR}/MANIFEST.sha256.json", encoding="utf-8"))
if not os.path.exists(f"{VERI}/.tamam"):
    kaynak = f"{DRIVE_KLASOR}/{VERI_ZIP}"
    if not os.path.exists(kaynak):
        raise SystemExit(f"{kaynak} bulunamadı.")
    print("ZIP kopyalanıyor ve denetleniyor...")
    shutil.copy(kaynak, "/content/v.zip")
    if sha256("/content/v.zip") != MANIFEST["zip_sha256"]:
        raise SystemExit("ZIP'in SHA-256 özeti manifestle uyuşmuyor: Drive'a yeniden yükleyin.")
    !unzip -q -o /content/v.zip -d {VERI}
    os.remove("/content/v.zip")
    for ad, s in MANIFEST["dosyalar"].items():
        if sha256(f"{VERI}/{ad}") != s:
            raise SystemExit(f"{ad} bozuk; ZIP'i yeniden yükleyin.")
    open(f"{VERI}/.tamam", "w").write("ok")
!python {VERI}/dogrula_lite.py {VERI}
""")

kod(r"""
#@title 5) Temel modeli yükle
import torch
from unsloth import FastVisionModel
from PIL import Image
def yukle(ad):
    try:
        return FastVisionModel.from_pretrained(ad, load_in_4bit=DORT_BIT, use_gradient_checkpointing="unsloth", max_seq_length=MAX_UZUNLUK)
    except TypeError:
        return FastVisionModel.from_pretrained(ad, load_in_4bit=DORT_BIT, use_gradient_checkpointing="unsloth")
try:
    model, processor = yukle(MODEL_ADI)
except Exception as e:
    print("Birinci model adı olmadı:", repr(e)[:200], "→", YEDEK_MODEL)
    MODEL_ADI = YEDEK_MODEL
    model, processor = yukle(MODEL_ADI)
tok = getattr(processor, "tokenizer", processor)
def sablon(mesajlar, uret=False):
    return processor.apply_chat_template(mesajlar, tokenize=False, add_generation_prompt=uret, enable_thinking=False)
print("Model:", MODEL_ADI, "·", torch.cuda.get_device_name(0))
""")

kod(r"""
#@title 6) Üretim, cevap ayıklama ve önbellekli değerlendirme
def oku(ad):
    return [json.loads(l) for l in open(f"{VERI}/veri/{ad}", encoding="utf-8")]
def resim(yol):
    return Image.open(f"{VERI}/{yol}").convert("RGB")
def cevap_harfi(metin):
    m = re.findall(r"Doğru cevap\s*[:：]\s*\**\s*\(?([A-E])\b", metin or "")
    if m:
        return m[-1]
    m = re.findall(r"(?:cevap|yanıt)[^A-Za-z]{0,20}\b([A-E])\)", metin or "", flags=re.I)
    return m[-1] if m else None
def uret(mesaj_listeleri, max_yeni=1024):
    FastVisionModel.for_inference(model)
    tok.padding_side = "left"
    metinler, resimler = [], []
    for msjs in mesaj_listeleri:
        msj = []
        for m in msjs:
            parca = []
            for p in m["content"]:
                if p["type"] == "image":
                    resimler.append(resim(p["image"])); parca.append({"type": "image"})
                else:
                    parca.append({"type": "text", "text": p["text"]})
            msj.append({"role": m["role"], "content": parca})
        metinler.append(sablon(msj, uret=True))
    girdi = processor(text=metinler, images=resimler or None, return_tensors="pt", padding=True, add_special_tokens=False).to("cuda")
    with torch.no_grad():
        cikti = model.generate(**girdi, max_new_tokens=max_yeni, do_sample=False, use_cache=True)
    yeni = cikti[:, girdi["input_ids"].shape[1]:]
    return [re.sub(r"<think>.*?</think>\s*", "", t, flags=re.S).strip() for t in tok.batch_decode(yeni, skip_special_tokens=True)]

def degerlendir(etiket, kayitlar, batch=None):
    # soru soru Drive'a yazar; kopma olursa yapılanlar atlanır. Çözümleme iki model için de aynıdır (açgözlü, aynı istem).
    batch = batch or URETIM_BATCH
    yol = f"{DRIVE_KLASOR}/sonuclar/{etiket}.jsonl"
    yapilan = {json.loads(l)["id"]: json.loads(l) for l in open(yol, encoding="utf-8")} if os.path.exists(yol) else {}
    kalan = [k for k in kayitlar if k["id"] not in yapilan]
    metinli = [k for k in kalan if not any(p["type"] == "image" for p in k["messages"][1]["content"])]
    gorselli = [k for k in kalan if k not in metinli]
    bas = time.time()
    with open(yol, "a", encoding="utf-8") as f:
        gruplar = [metinli[i:i + batch] for i in range(0, len(metinli), batch)] + [[k] for k in gorselli]
        for gi, grup in enumerate(gruplar):
            for k, y in zip(grup, uret([k["messages"][:2] for k in grup])):
                r = {"id": k["id"], "ders": k["ders"], "cevap": k.get("cevap"), "tahmin": cevap_harfi(y), "yanit": y}
                yapilan[k["id"]] = r
                f.write(json.dumps(r, ensure_ascii=False) + "\n")
            if gi % 10 == 0:
                print(f"  {etiket}: {len(yapilan)}/{len(kayitlar)} ({time.time() - bas:.0f} sn)")
    return [yapilan[k["id"]] for k in kayitlar]

def puan(sonuc):
    d = collections.defaultdict(lambda: [0, 0])
    for r in sonuc:
        d[r["ders"]][1] += 1
        d[r["ders"]][0] += int(r["tahmin"] == r["cevap"])
    return dict(d)

HIZLI20 = oku("hizli20.jsonl")
SINAV = [json.loads(l) for l in open(f"{VERI}/sinav/sinav_220.jsonl", encoding="utf-8")]
TEST = oku("test.jsonl")
if TEST_DERS_BASI:
    _r = random.Random(TOHUM); _g = collections.defaultdict(list)
    for k in TEST: _g[k["ders"]].append(k)
    TEST = [k for d in sorted(_g) for k in _r.sample(_g[d], min(TEST_DERS_BASI, len(_g[d])))]
YOKLAMA = oku("bilgi_yoklama.jsonl")
DAVRANIS = oku("davranis_koruma.jsonl")
print(f"hızlı 20: {len(HIZLI20)} · sınav: {len(SINAV)} · test dilimi: {len(TEST)} · bilgi yoklama: {len(YOKLAMA)} · davranış: {len(DAVRANIS)}")
""")

kod(r"""
#@title 7) ÖNCE değerlendirme — eğitilmemiş Qwen3.5-4B (önbellekten okunur)
ONCE = {ad: degerlendir(f"once_{ad}", kume) for ad, kume in
        [("hizli20", HIZLI20), ("sinav220", SINAV), ("test", TEST), ("yoklama", YOKLAMA)]}
ONCE_DAVRANIS = degerlendir("once_davranis", DAVRANIS, batch=8)
for ad, s in ONCE.items():
    p = puan(s); dog = sum(v[0] for v in p.values()); top = sum(v[1] for v in p.values())
    print(f"ÖNCE · {ad}: {dog}/{top} (%{100 * dog / max(1, top):.1f})")
""")

kod(r"""
#@title 8) Eğitim verisini hazırla — ders tabakalı serpiştirme · gerçek token sayımı · maske ve stil denetimi
# (Kume list tabanlıdır; torch Dataset kullanılmaz)
EGITIM_K = oku("egitim.jsonl")
DOGRU_K = oku("dogrulama.jsonl")
_r = random.Random(TOHUM)
_g = collections.defaultdict(list)
for k in DOGRU_K: _g[k["ders"]].append(k)
DOGRU_ALT = [k for d in sorted(_g) for k in _r.sample(_g[d], min(len(_g[d]), max(1, DOGRULAMA_ALT * len(_g[d]) // len(DOGRU_K))))]

def serpistir(kayitlar, pencere=64):
    # her pencerede ders ve kayıt türü (soru/bilgi) oranları korunur; bilgiler epoch boyunca düzgün dağılır
    r = random.Random(TOHUM)
    kova = collections.defaultdict(list)
    for k in kayitlar: kova[(k["ders"], k["kayit_turu"])].append(k)
    for v in kova.values(): r.shuffle(v)
    toplam = len(kayitlar); sira = []; imlec = {a: 0.0 for a in kova}; oran = {a: len(v) / toplam for a, v in kova.items()}
    while len(sira) < toplam:
        for a in sorted(kova, key=lambda a: imlec[a] / max(oran[a], 1e-9)):
            if kova[a]:
                sira.append(kova[a].pop()); imlec[a] += 1
                break
    for i in range(0, len(sira), pencere):
        p = sira[i:i + pencere]; r.shuffle(p); sira[i:i + pencere] = p
    return sira
EGITIM_K = serpistir(EGITIM_K)

class Kume(list):
    # Unsloth'un SFTTrainer'ı yalnızca datasets.Dataset, list veya tuple kabul eder. list'ten türetilir; görseller
    # yine yalnızca istenen kayıt için, o anda yüklenir (bellek dolmaz).
    def _cevir(self, kayit):
        msj = []
        for m in kayit["messages"]:
            parca = []
            for p in m["content"]:
                parca.append({"type": "image", "image": resim(p["image"])} if p["type"] == "image" else {"type": "text", "text": p["text"]})
            msj.append({"role": m["role"], "content": parca})
        return {"messages": msj}
    def __getitem__(self, i):
        if isinstance(i, slice):
            return [self._cevir(k) for k in list.__getitem__(self, i)]
        return self._cevir(list.__getitem__(self, i))
    def __iter__(self):
        for i in range(len(self)):
            yield self[i]

# gerçek token sayımı (görselsiz metin) — sınırı aşanlar eğitimden çıkarılır ve raporlanır
uzun = [k["id"] for k in EGITIM_K if len(tok(sablon([{"role": m["role"], "content": [p for p in m["content"] if p["type"] == "text"]} for m in k["messages"]]))["input_ids"]) > MAX_UZUNLUK - 600]
if uzun:
    print(f"UYARI: {len(uzun)} kayıt uzunluk sınırına yakın, çıkarıldı: {uzun[:5]}")
    EGITIM_K = [k for k in EGITIM_K if k["id"] not in set(uzun)]
egitim, dogrulama = Kume(EGITIM_K), Kume(DOGRU_ALT)
print(f"Eğitim: {len(egitim)} kayıt · doğrulama alt kümesi: {len(dogrulama)} · tam doğrulama: {len(DOGRU_K)}")

# stil uyumu (100K v1 dersi): veri yanıtları temel modelin kendi yanıtlarından çok kısa olmamalı
uz_veri = sum(len(k["messages"][2]["content"][0]["text"]) for k in TEST if k.get("kayit_turu") == "soru") / max(1, len(TEST))
uz_temel = sum(len(r["yanit"] or "") for r in ONCE["test"]) / max(1, len(ONCE["test"]))
print(f"Stil uyumu: veri yanıtı ort. {uz_veri:.0f} karakter · temel model ort. {uz_temel:.0f} karakter · oran {uz_veri / max(1, uz_temel):.2f}")
if uz_veri < 0.6 * uz_temel:
    print("UYARI: Veri yanıtları temel modelden belirgin biçimde kısa — yanıtlar kısalabilir (v1 riski).")
""")

kod(r"""
#@title 9) LoRA'yı kur (görme katmanları dondurulur → mmproj değişmez)
LORA_KLASOR = f"{DRIVE_KLASOR}/cikti/lora"
CKPT = f"{DRIVE_KLASOR}/ckpt"
EGITIM_BITTI = os.path.exists(f"{LORA_KLASOR}/adapter_config.json")
if not EGITIM_BITTI:
    model = FastVisionModel.get_peft_model(
        model, finetune_vision_layers=False, finetune_language_layers=True, finetune_attention_modules=True,
        finetune_mlp_modules=True, r=LORA_R, lora_alpha=LORA_ALPHA, lora_dropout=LORA_DROPOUT, bias="none", random_state=TOHUM)
    FastVisionModel.for_training(model)
    from unsloth.trainer import UnslothVisionDataCollator
    tok.padding_side = "right"
    topla = UnslothVisionDataCollator(model, processor, train_on_responses_only=True,
                                      instruction_part="<|im_start|>user\n", response_part="<|im_start|>assistant\n")
    # maske denetimi: yalnızca asistan yanıtı eğitilmeli
    ornek = topla([egitim[0]])
    etiket = ornek["labels"][0]
    egitilen = tok.decode([t for t, l in zip(ornek["input_ids"][0].tolist(), etiket.tolist()) if l != -100])
    print("MASKE DENETİMİ — eğitilen kısım (ilk 400 karakter):\n", egitilen[:400])
    if "<|im_start|>user" in egitilen or "Sen \"KampüsAI\"" in egitilen:
        raise SystemExit("Maske hatalı: istem token'ları da eğitiliyor.")
""")

kod(r"""
#@title 10) EĞİTİM — kayıp her 25 adımda · loss_history.csv · canlı grafik · aşırı öğrenme izleyicisi · Drive'dan devam
from trl import SFTTrainer, SFTConfig
from transformers import TrainerCallback, EarlyStoppingCallback
import dataclasses, matplotlib.pyplot as plt
from IPython.display import clear_output, display

KAYIP_CSV = f"{DRIVE_KLASOR}/kayit/loss_history.csv"
class KayipYaz(TrainerCallback):
    def __init__(self):
        self.bas = time.time(); self.ema = None; self.evals = []; self.trains = []; self.uyarilar = []
        if os.path.exists(KAYIP_CSV):
            for s in csv.DictReader(open(KAYIP_CSV, encoding="utf-8")):
                (self.evals if s["tur"] == "eval" else self.trains).append((int(s["adim"]), float(s["kayip"])))
        else:
            open(KAYIP_CSV, "w", encoding="utf-8").write("adim,tur,kayip,ogrenme_hizi,gecen_sn\n")
    def _yaz(self, adim, tur, kayip, lr):
        with open(KAYIP_CSV, "a", encoding="utf-8") as f:
            f.write(f"{adim},{tur},{kayip:.5f},{lr:.3e},{time.time() - self.bas:.0f}\n")
    def _grafik(self):
        plt.figure(figsize=(9, 4))
        if self.trains: plt.plot(*zip(*self.trains), label="eğitim kaybı", lw=1)
        if self.evals: plt.plot(*zip(*self.evals), "o-", label="doğrulama kaybı (görülmemiş şablonlar)")
        plt.xlabel("adım"); plt.ylabel("kayıp"); plt.legend(); plt.grid(alpha=.3); plt.title("Train vs Eval Loss")
        plt.savefig(f"{DRIVE_KLASOR}/kayit/kayip_grafigi.png", dpi=110, bbox_inches="tight"); plt.close()
    def on_log(self, args, state, control, logs=None, **kw):
        if not logs: return
        if "loss" in logs:
            k = logs["loss"]; self.ema = k if self.ema is None else 0.9 * self.ema + 0.1 * k
            self.trains.append((state.global_step, k)); self._yaz(state.global_step, "train", k, logs.get("learning_rate", 0))
            gecen = time.time() - self.bas; hiz = max(1, state.global_step - (self.trains[0][0] if self.trains else 0)) / max(1, gecen)
            kalan = (state.max_steps - state.global_step) / max(hiz, 1e-9) / 3600
            print(f"adım {state.global_step:5d}/{state.max_steps} · eğitim kaybı {k:.4f} · lr {logs.get('learning_rate', 0):.2e} · "
                  f"grad {logs.get('grad_norm', 0):.2f} · kalan ~{kalan:.1f} sa")
            if k < 0.20:
                print("  ⚠ EZBER UYARISI: eğitim kaybı 0,20'nin altında.")
        if "eval_loss" in logs:
            e = logs["eval_loss"]; self.evals.append((state.global_step, e)); self._yaz(state.global_step, "eval", e, 0)
            fark = e - (self.ema or e)
            print(f"adım {state.global_step:5d} · DOĞRULAMA KAYBI {e:.4f} · fark (eval − train) {fark:+.4f}")
            if fark > FARK_ESIGI:
                self.uyarilar.append((state.global_step, "fark")); print(f"  ⚠ UYARI: eval − train farkı {FARK_ESIGI} eşiğini aştı.")
            if len(self.evals) >= 3 and self.evals[-1][1] > self.evals[-2][1] > self.evals[-3][1] and self.trains and self.trains[-1][1] < self.trains[max(0, len(self.trains) - 20)][1]:
                self.uyarilar.append((state.global_step, "asiri")); print("  ⚠ AŞIRI ÖĞRENME UYARISI: doğrulama kaybı art arda yükseliyor, eğitim kaybı düşüyor.")
            self._grafik()

class SiraliEgitici(SFTTrainer):
    # serpiştirilmiş sıra korunur (rastgele karıştırma yok); kopmada aynı sıradan devam edilir
    def _get_train_sampler(self, *a, **k):
        return torch.utils.data.SequentialSampler(self.train_dataset)

if not EGITIM_BITTI:
    alanlar = {f.name for f in dataclasses.fields(SFTConfig)}
    ayar = dict(per_device_train_batch_size=BATCH, per_device_eval_batch_size=BATCH, gradient_accumulation_steps=BIRIKTIRME,
                num_train_epochs=EPOCH, learning_rate=OGRENME_HIZI, warmup_ratio=ISINMA, lr_scheduler_type="cosine",
                optim="adamw_8bit", weight_decay=AGIRLIK_CURUMESI, max_grad_norm=1.0,
                logging_strategy="steps", logging_steps=KAYIP_ADIMI, logging_first_step=True,
                eval_strategy="steps", eval_steps=DEGER_ADIMI, save_strategy="steps", save_steps=DEGER_ADIMI, save_total_limit=3,
                load_best_model_at_end=True, metric_for_best_model="eval_loss", greater_is_better=False,
                output_dir=CKPT, bf16=BF16, fp16=not BF16, report_to="none", seed=TOHUM, data_seed=TOHUM,
                remove_unused_columns=False, dataset_text_field="", dataset_kwargs={"skip_prepare_dataset": True},
                dataloader_num_workers=2, neftune_noise_alpha=NEFTUNE)
    ayar["max_length" if "max_length" in alanlar else "max_seq_length"] = MAX_UZUNLUK
    ayar = {k: v for k, v in ayar.items() if k in alanlar}
    IZLEYICI = KayipYaz()
    geri = [IZLEYICI, EarlyStoppingCallback(early_stopping_patience=ERKEN_DURDURMA, early_stopping_threshold=0.001)]
    def kur(ayar):
        try:
            return SiraliEgitici(model=model, processing_class=processor, data_collator=topla, train_dataset=egitim,
                                 eval_dataset=dogrulama, args=SFTConfig(**ayar), callbacks=geri)
        except TypeError:
            return SiraliEgitici(model=model, tokenizer=processor, data_collator=topla, train_dataset=egitim,
                                 eval_dataset=dogrulama, args=SFTConfig(**ayar), callbacks=geri)
    trainer = kur(ayar)
    devam = bool(glob.glob(f"{CKPT}/checkpoint-*"))
    print(f"Eğitim: ~{len(egitim) // (BATCH * BIRIKTIRME) * EPOCH} adım" + (" (Drive'daki ara kayıttan devam)" if devam else ""))
    try:
        trainer.train(resume_from_checkpoint=devam)
    except Exception as e:
        if "neftune" in repr(e).lower() and NEFTUNE:
            print("NEFTune bu sürümde desteklenmedi; kapatılıp yeniden deneniyor:", repr(e)[:150])
            ayar.pop("neftune_noise_alpha", None); trainer = kur(ayar); trainer.train(resume_from_checkpoint=devam)
        else:
            raise
    print("En iyi doğrulama kaybı:", trainer.state.best_metric, "· en iyi kayıt:", trainer.state.best_model_checkpoint)
    model.save_pretrained(LORA_KLASOR); processor.save_pretrained(LORA_KLASOR)
    json.dump({"log": trainer.state.log_history, "uyarilar": IZLEYICI.uyarilar, "en_iyi": trainer.state.best_metric},
              open(f"{DRIVE_KLASOR}/kayit/egitim_gunlugu.json", "w"), indent=1)
else:
    print("Eğitim daha önce tamamlanmış; LoRA Drive'dan yükleniyor.")
    del model; torch.cuda.empty_cache()
    model, processor = yukle(LORA_KLASOR); tok = getattr(processor, "tokenizer", processor)
display(Image.open(f"{DRIVE_KLASOR}/kayit/kayip_grafigi.png")) if os.path.exists(f"{DRIVE_KLASOR}/kayit/kayip_grafigi.png") else None
""")

kod(r"""
#@title 10b) (Koşullu) 2. epoch — yalnızca doğrulama kaybı hâlâ belirgin biçimde düşüyorsa
gunluk = json.load(open(f"{DRIVE_KLASOR}/kayit/egitim_gunlugu.json"))
ev = [x["eval_loss"] for x in gunluk["log"] if "eval_loss" in x]
kosul = len(ev) >= 4 and ev[-1] < ev[-4] * 0.99 and not gunluk["uyarilar"]
print("Son doğrulama kayıpları:", [round(x, 4) for x in ev[-4:]], "→ 2. epoch", "ÖNERİLİR" if kosul else "GEREKMİYOR")
IKINCI_EPOCH = False   # koşul sağlanıyorsa True yapıp bu hücreyi yeniden çalıştırın (en iyi LoRA'dan yarım lr ile 1 epoch daha)
if IKINCI_EPOCH and kosul and not os.path.exists(f"{LORA_KLASOR}2/adapter_config.json"):
    ayar.update(learning_rate=OGRENME_HIZI / 2, num_train_epochs=1, output_dir=f"{CKPT}2")
    trainer = kur(ayar); trainer.train(); model.save_pretrained(f"{LORA_KLASOR}2"); processor.save_pretrained(f"{LORA_KLASOR}2")
""")

kod(r"""
#@title 11) SONRA değerlendirme — en iyi checkpoint (aynı setler, aynı çözümleme)
SONRA = {ad: degerlendir(f"sonra_{ad}", kume) for ad, kume in
         [("hizli20", HIZLI20), ("sinav220", SINAV), ("test", TEST), ("yoklama", YOKLAMA)]}
SONRA_DAVRANIS = degerlendir("sonra_davranis", DAVRANIS, batch=8)
""")

kod(r"""
#@title 12) Kafa kafaya: Eğitilmemiş vs İnce ayarlı · ders bazında · McNemar · kapı K1–K4, K6
from scipy.stats import binomtest
from IPython.display import Markdown
def mcnemar(a, b):
    ia = {r["id"]: r["tahmin"] == r["cevap"] for r in a}; ib = {r["id"]: r["tahmin"] == r["cevap"] for r in b}
    n01 = sum(1 for i in ia if not ia[i] and ib.get(i)); n10 = sum(1 for i in ia if ia[i] and not ib.get(i))
    p = binomtest(n01, n01 + n10, 0.5, alternative="greater").pvalue if n01 + n10 else 1.0
    return n01, n10, p
satir = ["| Küme | Eğitilmemiş | İnce ayarlı | Fark |", "|---|---:|---:|---:|"]
TOPLAM = {}
for ad in ONCE:
    o, s = puan(ONCE[ad]), puan(SONRA[ad])
    od, sd, n = sum(v[0] for v in o.values()), sum(v[0] for v in s.values()), sum(v[1] for v in o.values())
    TOPLAM[ad] = (od, sd, n); satir.append(f"| {ad} | {od}/{n} | {sd}/{n} | {sd - od:+d} |")
ders = ["", "| Ders (sınav 220) | Eğitilmemiş | İnce ayarlı | ≥17/20 | Gerileme |", "|---|---:|---:|:---:|:---:|"]
o, s = puan(ONCE["sinav220"]), puan(SONRA["sinav220"])
gerileme = []
for d in sorted(o):
    if s[d][0] < o[d][0] - 1: gerileme.append(d)
    ders.append(f"| {d} | {o[d][0]}/20 | {s[d][0]}/20 | {'✅' if s[d][0] >= 17 else '—'} | {'❌' if d in gerileme else ''} |")
ot, st_ = puan(ONCE["test"]), puan(SONRA["test"])
test_geri = [d for d in ot if st_[d][0] / st_[d][1] < ot[d][0] / ot[d][1] - 0.02]
n01, n10, p = mcnemar(ONCE["test"], SONRA["test"])
gunluk = json.load(open(f"{DRIVE_KLASOR}/kayit/egitim_gunlugu.json"))
KAPI = {"K1_hizli20_en_az_17": TOPLAM["hizli20"][1] >= 17,
        "K2_sinav220_temelden_yuksek_ve_187": TOPLAM["sinav220"][1] > TOPLAM["sinav220"][0] and TOPLAM["sinav220"][1] >= 187,
        "K3_test_mcnemar_p_0_05": TOPLAM["test"][1] > TOPLAM["test"][0] and p < 0.05,
        "K4_gerileme_yok": not gerileme and not test_geri,
        "K6_asiri_ogrenme_uyarisi_yok": not gunluk["uyarilar"]}
with open(f"{DRIVE_KLASOR}/sonuclar/karsilastirma.csv", "w", encoding="utf-8") as f:
    f.write("kume,id,ders,cevap,egitilmemis,ince_ayarli\n")
    for ad in ONCE:
        sm = {r["id"]: r for r in SONRA[ad]}
        for r in ONCE[ad]:
            f.write(f"{ad},{r['id']},{r['ders']},{r['cevap']},{r['tahmin']},{sm[r['id']]['tahmin']}\n")
rapor = "# Kafa kafaya karşılaştırma\n\n" + "\n".join(satir + ders) + \
        f"\n\nMcNemar (test dilimi): yalnız ince ayarlı doğru {n01} · yalnız eğitilmemiş doğru {n10} · p = {p:.4f}\n\n" + \
        "\n".join(f"- {k}: {'✅' if v else '❌'}" for k, v in KAPI.items())
open(f"{DRIVE_KLASOR}/sonuclar/karsilastirma.md", "w", encoding="utf-8").write(rapor)
display(Markdown(rapor))
""")

kod(r"""
#@title 13) 16-bit birleştirme → kampusai-v1-16bit (50K zincirinin başlangıç modeli)
BIRLESIK = f"{DRIVE_KLASOR}/cikti/kampusai-v1-16bit"
if not os.path.exists(f"{BIRLESIK}/config.json"):
    model.save_pretrained_merged(BIRLESIK, processor, save_method="merged_16bit")
print("16-bit:", BIRLESIK, os.listdir(BIRLESIK)[:8])
""")

kod(r"""
#@title 14) GGUF Q4_K_M + mmproj uyumluluk testi (llama.cpp, CUDA ile derlenir ~10 dk)
GGUF = f"{DRIVE_KLASOR}/cikti/gguf"; os.makedirs(GGUF, exist_ok=True)
YENI_GGUF = f"{GGUF}/kampusai-qwen4b-Q4_K_M.gguf"
if not os.path.exists("/content/llama.cpp/build/bin/llama-server"):
    !git clone --depth 1 https://github.com/ggml-org/llama.cpp /content/llama.cpp
    !cd /content/llama.cpp && cmake -B build -DGGML_CUDA=ON -DLLAMA_CURL=OFF > /dev/null && cmake --build build -j --config Release --target llama-server llama-quantize llama-mtmd-cli > /dev/null
    !pip install -q /content/llama.cpp/gguf-py sentencepiece protobuf
if not os.path.exists(YENI_GGUF):
    !python /content/llama.cpp/convert_hf_to_gguf.py {BIRLESIK} --outfile /content/yeni-f16.gguf --outtype f16
    !/content/llama.cpp/build/bin/llama-quantize /content/yeni-f16.gguf {YENI_GGUF} Q4_K_M
from huggingface_hub import hf_hub_download
TEMEL_GGUF = hf_hub_download(GGUF_DEPO, "Qwen3.5-4B-Q4_K_M.gguf")
MMPROJ = hf_hub_download(GGUF_DEPO, "mmproj-F16.gguf")
print("Yeni:", os.path.getsize(YENI_GGUF) / 2**30, "GB · temel:", os.path.getsize(TEMEL_GGUF) / 2**30, "GB")
""")

kod(r"""
#@title 15) Sevk edilecek dosyalarla kafa kafaya: temel Q4_K_M vs yeni Q4_K_M (sınav 220, llama-server, düşünme kapalı)
import urllib.request, base64
def gguf_sinav(gguf, etiket):
    yol = f"{DRIVE_KLASOR}/sonuclar/gguf_{etiket}.jsonl"
    if os.path.exists(yol):
        return [json.loads(l) for l in open(yol, encoding="utf-8")]
    p = subprocess.Popen(["/content/llama.cpp/build/bin/llama-server", "-m", gguf, "--mmproj", MMPROJ, "-ngl", "99", "-c", "16384",
                          "-np", "4", "--jinja", "--reasoning", "off", "--port", "8091"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(120):
        try: urllib.request.urlopen("http://127.0.0.1:8091/health", timeout=2); break
        except Exception: time.sleep(2)
    sonuc = []
    for s in SINAV:
        msj = []
        for m in s["messages"][:2]:
            icerik = []
            for c in m["content"]:
                if c["type"] == "image":
                    icerik.append({"type": "image_url", "image_url": {"url": "data:image/png;base64," + base64.b64encode(open(f"{VERI}/{c['image']}", "rb").read()).decode()}})
                else:
                    icerik.append({"type": "text", "text": c["text"]})
            msj.append({"role": m["role"], "content": icerik})
        govde = json.dumps({"messages": msj, "temperature": 0, "max_tokens": 1024}).encode()
        y = json.loads(urllib.request.urlopen(urllib.request.Request("http://127.0.0.1:8091/v1/chat/completions", data=govde,
                       headers={"content-type": "application/json"}), timeout=600).read())["choices"][0]["message"]["content"]
        sonuc.append({"id": s["id"], "ders": s["ders"], "cevap": s["cevap"], "tahmin": cevap_harfi(y), "yanit": y})
    p.terminate(); p.wait()
    with open(yol, "w", encoding="utf-8") as f:
        for r in sonuc: f.write(json.dumps(r, ensure_ascii=False) + "\n")
    return sonuc
G_TEMEL, G_YENI = gguf_sinav(TEMEL_GGUF, "temel"), gguf_sinav(YENI_GGUF, "yeni")
gt, gy = sum(r["tahmin"] == r["cevap"] for r in G_TEMEL), sum(r["tahmin"] == r["cevap"] for r in G_YENI)
KAPI["K5_gguf_temelden_yuksek"] = gy > gt
print(f"GGUF sınav 220 — temel: {gt}/220 · yeni: {gy}/220")
""")

kod(r"""
#@title 16) Kapı kararı
KAPI = {k: bool(v) for k, v in KAPI.items()}   # numpy bool (McNemar p < 0,05) JSON'a yazılamaz → Python bool
karar = all(KAPI.values())
json.dump({"kapi": KAPI, "karar": "UYGULAMAYA_KONABILIR" if karar else "KONMAMALI", "toplamlar": TOPLAM,
           "gguf": {"temel": int(gt), "yeni": int(gy)}, "zaman": time.strftime("%Y-%m-%d %H:%M")},
          open(f"{DRIVE_KLASOR}/sonuclar/kapi_karari.json", "w"), ensure_ascii=False, indent=1,
          default=lambda o: o.item() if hasattr(o, "item") else str(o))
print("\n".join(f"{'✅' if v else '❌'} {k}" for k, v in KAPI.items()))
print("\nKARAR:", "✅ UYGULAMAYA KONABİLİR" if karar else "❌ KONMAMALI — ders bazında tablo ve karsilastirma.csv ile teşhis yapın.")
print("İndirilecekler: cikti/kampusai-v1-16bit (50K zinciri) · cikti/gguf/kampusai-qwen4b-Q4_K_M.gguf (uygulama) · sonuclar/ · kayit/")
""")


def main():
    nb = {"cells": HUCRELER, "metadata": {"accelerator": "GPU", "colab": {"provenance": [], "gpuType": "L4"},
                                          "kernelspec": {"name": "python3", "display_name": "Python 3"},
                                          "language_info": {"name": "python"}}, "nbformat": 4, "nbformat_minor": 0}
    hedef = O.VERI / "paket" / "KampusAI_120K_Egitim.ipynb"
    hedef.parent.mkdir(parents=True, exist_ok=True)
    hedef.write_text(json.dumps(nb, ensure_ascii=False, indent=1), encoding="utf-8")
    # sözdizimi denetimi (IPython '!' satırları hariç)
    import ast
    for i, h in enumerate(HUCRELER):
        if h["cell_type"] == "code":
            kaynak = re.sub(r"^(\s*)[!%].*$", r"\1pass", "".join(h["source"]), flags=re.M)
            ast.parse(kaynak)
    print(f"{hedef} ({len(HUCRELER)} hücre) — sözdizimi denetimi geçti")


import re  # noqa: E402

if __name__ == "__main__":
    main()
