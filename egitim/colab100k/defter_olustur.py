"""KampusAI 100K Colab eğitim defterini (.ipynb) üretir: python defter_olustur.py <çıktı.ipynb>"""
import json
import sys

HUCRELER = []


def md(metin):
    HUCRELER.append({"cell_type": "markdown", "metadata": {}, "source": metin.strip("\n").splitlines(True)})


def kod(metin):
    HUCRELER.append({"cell_type": "code", "metadata": {}, "execution_count": None, "outputs": [], "source": metin.strip("\n").splitlines(True)})


md("""
# KampüsAI — Qwen3.5-4B 100K eğitim defteri (sürüm 4)

Bu defter sırasıyla şunları yapar:
1. **Kurulum:** Gerekli her şeyi indirip kurar. Bilgisayarda veya Colab'da önceden yüklü bir şey gerekmez.
2. **Veriyi hazırlama:** Google Drive'daki `KampusAI/KampusAI-100K-veri.zip` dosyasını açar ve sağlama (SHA-256) denetimi yapar.
3. **Önce sınavı:** Eğitilmemiş Qwen3.5-4B'yi 220 soruluk kapalı sınava sokar.
4. **Eğitim:** 100.000 soruyla LoRA eğitimi yapar. Ara kayıtlar Drive'a yazılır; bağlantı koparsa kaldığı yerden devam eder.
5. **Sonra sınavı:** Eğitilmiş modeli aynı 220 soruyla sınar.
6. **Karşılaştırma:** Ders başına önce/sonra sonuçlarını 17/20 hedefine göre tablo hâlinde verir.
7. **Paketleme:** 16-bit birleştirilmiş modeli (50K turlarının başlangıcı), uygulamanın kullandığı **Q4_K_M GGUF** dosyasını ve **mmproj** dosyasını Drive'a kaydeder.

**Nasıl çalıştırılır:** Menüden **Çalışma zamanı → Çalışma zamanı türünü değiştir → A100 GPU** seçin (A100 yoksa L4). Ardından **Çalışma zamanı → Tümünü çalıştır**. Bir hücre "oturumu yeniden başlatın" derse, aynı menüden tekrar **Tümünü çalıştır** deyin; biten adımlar atlanır.
""")

kod('''
#@title 1) Ayarlar (genelde değiştirmeniz gerekmez)
DRIVE_KLASOR = "/content/drive/MyDrive/KampusAI"      # KampusAI-100K-veri.zip bu klasörde olmalı
VERI_ZIP     = "KampusAI-100K-veri.zip"
MODEL_ADI    = "unsloth/Qwen3.5-4B"                    # uygulamadaki modelle (unsloth/Qwen3.5-4B-GGUF) aynı model
YEDEK_MODEL  = "Qwen/Qwen3.5-4B"                       # birincisi indirilemezse
MMPROJ_DEPO  = "unsloth/Qwen3.5-4B-GGUF"               # görsel projektör (görme katmanlarına dokunulmadığı için uyumlu)
DAGITIM_ADI  = "kampusai-qwen4b-v1"
HEDEF_DOGRU  = 17                                      # ders başına 20 soruda hedef
EPOCH        = 1
LORA_R       = 32
OGRENME_HIZI = 1e-4
MAX_UZUNLUK  = 3072
KAYIT_ADIMI  = 300                                     # kaç adımda bir Drive'a ara kayıt
''')

kod('''
#@title 2) Drive'ı bağla ve ekran kartını kontrol et
import os, json, time, subprocess, shutil, glob, re, hashlib, random
from google.colab import drive
drive.mount("/content/drive")
os.makedirs(DRIVE_KLASOR, exist_ok=True)
for alt in ["sonuclar", "ara_kayitlar", "cikti"]:
    os.makedirs(f"{DRIVE_KLASOR}/{alt}", exist_ok=True)
gpu = subprocess.run(["nvidia-smi", "--query-gpu=name,memory.total", "--format=csv,noheader"], capture_output=True, text=True).stdout.strip()
print("Ekran kartı:", gpu or "YOK")
if not gpu:
    raise SystemExit("GPU yok! Çalışma zamanı → Çalışma zamanı türünü değiştir → A100 (yoksa L4) seçip tekrar Tümünü çalıştırın.")
import torch
BF16 = torch.cuda.is_bf16_supported()        # T4 gibi eski kartlarda yok → fp16 kullanılır
DORT_BIT = False                              # 4-bit yükleme yalnızca belleği küçük kartlarda
if "A100" in gpu or "H100" in gpu:
    PROFIL, BATCH, BIRIKTIRME = "buyuk", 8, 2
elif "L4" in gpu or "A10" in gpu:
    PROFIL, BATCH, BIRIKTIRME = "orta", 2, 8
else:
    PROFIL, BATCH, BIRIKTIRME = "kucuk", 1, 16
    DORT_BIT = True
    MAX_UZUNLUK = min(MAX_UZUNLUK, 2048)
    print("UYARI: Bu kart (", gpu, ") yavaş. Eğitim çok uzun sürer (T4'te 2 günü aşabilir); A100 veya L4 önerilir.")
    print("Bu kartta 4-bit yükleme, fp16 ve 2048 token sınırıyla devam ediliyor.")
print("bf16 desteği:", "var" if BF16 else "yok (fp16 kullanılacak)")
print(f"Profil: {PROFIL} · batch {BATCH} × biriktirme {BIRIKTIRME} = etkin {BATCH * BIRIKTIRME}")
bos = shutil.disk_usage(DRIVE_KLASOR).free / 2**30
print(f"Drive'da boş alan: {bos:.1f} GB (en az ~15 GB önerilir)")
''')

kod('''
#@title 3) Kütüphaneleri kur (ilk seferde ~3-5 dk)
import importlib.util
if importlib.util.find_spec("unsloth") is None:
    !pip install -q --upgrade pip
    !pip install -q unsloth
    !pip install -q --upgrade unsloth_zoo
    !pip install -q hf_transfer pillow
else:
    print("Kütüphaneler zaten kurulu.")
os.environ["HF_HUB_ENABLE_HF_TRANSFER"] = "1"

# Qwen3.5'i tanıyan transformers sürümü gerekir; tanımazsa en yeni sürüm kurulup oturum yeniden başlatılır
from transformers import AutoConfig
try:
    AutoConfig.from_pretrained(MODEL_ADI)
    print("transformers Qwen3.5'i tanıyor. ✔")
except Exception as e:
    print("transformers Qwen3.5'i tanımadı:", repr(e)[:200])
    !pip install -q --upgrade "git+https://github.com/huggingface/transformers"
    print("\\n>>> Oturum yeniden başlatılıyor. Bağlantı gelince menüden tekrar 'Tümünü çalıştır' deyin. <<<")
    os.kill(os.getpid(), 9)
''')

kod('''
#@title 4) Veriyi Drive'dan al, aç ve sağlamasını denetle
VERI = "/content/veri"
if not os.path.exists(f"{VERI}/birlesik/egitim.jsonl"):
    kaynak = f"{DRIVE_KLASOR}/{VERI_ZIP}"
    if not os.path.exists(kaynak):
        raise SystemExit(f"{kaynak} bulunamadı. Drive'da 'KampusAI' klasörü oluşturup {VERI_ZIP} dosyasını içine yükleyin.")
    print("ZIP kopyalanıyor ve açılıyor (~2-4 dk)...")
    shutil.copy(kaynak, "/content/veri.zip")
    !unzip -q -o /content/veri.zip -d /content
    os.remove("/content/veri.zip")
manifest = json.load(open(f"{VERI}/manifest.json", encoding="utf-8"))
def sha256(yol):
    h = hashlib.sha256()
    with open(yol, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()
for ad, bilgi in manifest["dosyalar"].items():
    durum = "✔" if sha256(f"{VERI}/{ad}") == bilgi["sha256"] else "✘ BOZUK"
    print(f"{durum} {ad} ({bilgi['kayit']} kayıt)")
    if "BOZUK" in durum:
        raise SystemExit("Dosya bozuk; ZIP'i Drive'a yeniden yükleyin.")
eksik = [y for _, y in (s.rstrip("\\n").split("\\t") for s in open(f"{VERI}/gorsel_sha256.tsv", encoding="utf-8")) if not os.path.exists(f"{VERI}/{y}")]
print(f"Görseller: {manifest['gorsel_dosya']} · eksik: {len(eksik)}")
print("Toplam kayıt:", manifest["toplam_kayit"], "· ayrım:", manifest["ayrim"])
''')

kod('''
#@title 5) Modeli yükle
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
print("Model yüklendi:", MODEL_ADI, "·", torch.cuda.get_device_name(0))

def sablon(mesajlar, uret=False):
    return processor.apply_chat_template(mesajlar, tokenize=False, add_generation_prompt=uret, enable_thinking=False)

# Uygulama modeli düşünme KAPALI (--reasoning off) çalıştırır. Eğitim metninin, çıkarımdaki istemle birebir aynı başlaması gerekir.
_d = [{"role": "system", "content": [{"type": "text", "text": "S"}]}, {"role": "user", "content": [{"type": "text", "text": "U"}]}]
_istem = sablon(_d, uret=True)
_tam = sablon(_d + [{"role": "assistant", "content": [{"type": "text", "text": "C"}]}])
DUSUNME_ONEKI = ""
if not _tam.startswith(_istem):
    ek = _istem.split("<|im_start|>assistant\\n")[-1]
    _tam2 = sablon(_d + [{"role": "assistant", "content": [{"type": "text", "text": ek + "C"}]}])
    if _tam2.startswith(_istem):
        DUSUNME_ONEKI = ek
print("Çıkarım istemi sonu:", repr(_istem[-60:]))
print("Yanıt öneki:", repr(DUSUNME_ONEKI) if DUSUNME_ONEKI else "(gerekmiyor — şablon uyumlu)")
''')

kod('''
#@title 6) Sınav fonksiyonu
def resim(yol):
    return Image.open(f"{VERI}/{yol}").convert("RGB")

def cevap_harfi(metin):
    m = re.findall(r"Doğru cevap\\s*[:：]\\s*\\**\\s*\\(?([A-E])\\b", metin)
    if m:
        return m[-1]
    m = re.findall(r"(?:cevap|yanıt)[^A-Za-z]{0,20}\\b([A-E])\\)", metin, flags=re.I)
    return m[-1] if m else None

def sinav_yap(etiket, batch=16):
    yol = f"{DRIVE_KLASOR}/sonuclar/sinav_{etiket}.jsonl"
    if os.path.exists(yol):
        print(f"'{etiket}' sınavı daha önce yapılmış, sonuçlar okunuyor.")
        return [json.loads(l) for l in open(yol, encoding="utf-8")]
    FastVisionModel.for_inference(model)
    tok.padding_side = "left"
    sorular = [json.loads(l) for l in open(f"{VERI}/sinav/sinav_220.jsonl", encoding="utf-8")]
    sonuc, bas = [], time.time()
    metinli = [s for s in sorular if not any(p["type"] == "image" for p in s["messages"][1]["content"])]
    gorselli = [s for s in sorular if s not in metinli]
    def uret(grup, gorsel):
        mesajlar = []
        resimler = []
        for s in grup:
            msj = []
            for m in s["messages"]:
                parca = []
                for p in m["content"]:
                    if p["type"] == "image":
                        resimler.append(resim(p["image"])); parca.append({"type": "image"})
                    else:
                        parca.append({"type": "text", "text": p["text"]})
                msj.append({"role": m["role"], "content": parca})
            mesajlar.append(sablon(msj, uret=True))
        girdi = processor(text=mesajlar, images=resimler or None, return_tensors="pt", padding=True, add_special_tokens=False).to("cuda")
        with torch.no_grad():
            cikti = model.generate(**girdi, max_new_tokens=1536, do_sample=False, use_cache=True)
        return tok.batch_decode(cikti[:, girdi["input_ids"].shape[1]:], skip_special_tokens=True)
    for i in range(0, len(metinli), batch):
        grup = metinli[i:i + batch]
        for s, y in zip(grup, uret(grup, False)):
            sonuc.append({"id": s["id"], "ders": s["ders"], "cevap": s["cevap"], "tahmin": cevap_harfi(y), "yanit": y})
        print(f"  {len(sonuc)}/220 ({time.time() - bas:.0f} sn)")
    for s in gorselli:
        y = uret([s], True)[0]
        sonuc.append({"id": s["id"], "ders": s["ders"], "cevap": s["cevap"], "tahmin": cevap_harfi(y), "yanit": y})
    print(f"  {len(sonuc)}/220 bitti ({time.time() - bas:.0f} sn)")
    with open(yol, "w", encoding="utf-8") as f:
        for r in sonuc:
            f.write(json.dumps(r, ensure_ascii=False) + "\\n")
    return sonuc

def ozet(sonuc):
    d = {}
    for r in sonuc:
        d.setdefault(r["ders"], [0, 0])
        d[r["ders"]][1] += 1
        d[r["ders"]][0] += int(r["tahmin"] == r["cevap"])
    return d
''')

kod('''
#@title 7) ÖNCE sınavı — eğitilmemiş Qwen3.5-4B (~15-30 dk)
if "model" not in globals() or "VERI" not in globals():
    raise SystemExit("Önce menüden Çalışma zamanı → Tümünü çalıştır deyin (bu hücre tek başına çalıştırılmamalı).")
once = sinav_yap("once")
o = ozet(once)
for ders, (d, n) in sorted(o.items()):
    print(f"{ders:14s} {d:2d}/{n}")
print("TOPLAM", sum(d for d, _ in o.values()), "/ 220")
''')

kod('''
#@title 8) Eğitim verisini hazırla
if "model" not in globals() or "VERI" not in globals():
    raise SystemExit("Önce menüden Çalışma zamanı → Tümünü çalıştır deyin (bu hücre tek başına çalıştırılmamalı).")
class KampusVeri(list):
    """Eğitici 'list' bekliyor; görseller yine de belleğe topluca değil, her örnek istendiğinde yüklenir."""
    def __init__(self, yol):
        super().__init__()
        self.kayitlar = [json.loads(l) for l in open(yol, encoding="utf-8")]
    def __len__(self):
        return len(self.kayitlar)
    def __iter__(self):
        return (self[i] for i in range(len(self)))
    def __getitem__(self, i):
        if isinstance(i, slice):
            return [self[j] for j in range(*i.indices(len(self)))]
        k = self.kayitlar[i]
        msj = []
        for m in k["messages"]:
            parca = []
            for p in m["content"]:
                if p["type"] == "image":
                    parca.append({"type": "image", "image": resim(p["image"])})
                else:
                    metin = p["text"]
                    if m["role"] == "assistant" and DUSUNME_ONEKI:
                        metin = DUSUNME_ONEKI + metin
                    parca.append({"type": "text", "text": metin})
            msj.append({"role": m["role"], "content": parca})
        return {"messages": msj}

egitim = KampusVeri(f"{VERI}/birlesik/egitim.jsonl")
dogrulama_tam = KampusVeri(f"{VERI}/birlesik/dogrulama.jsonl")
random.Random(7).shuffle(dogrulama_tam.kayitlar)
dogrulama_tam.kayitlar = dogrulama_tam.kayitlar[:400]
print("Eğitim:", len(egitim), "· doğrulama (alt küme):", len(dogrulama_tam))
''')

kod('''
#@title 9) EĞİTİM (A100: ~6-10 saat · L4: daha uzun). Kopsa bile tekrar çalıştırınca kaldığı yerden devam eder.
if "model" not in globals() or "VERI" not in globals():
    raise SystemExit("Önce menüden Çalışma zamanı → Tümünü çalıştır deyin (bu hücre tek başına çalıştırılmamalı).")
from unsloth.trainer import UnslothVisionDataCollator
from trl import SFTTrainer, SFTConfig
import dataclasses

LORA_KLASOR = f"{DRIVE_KLASOR}/cikti/lora-v1"
if os.path.exists(f"{LORA_KLASOR}/adapter_config.json"):
    print("Eğitim daha önce tamamlanmış; eğitilmiş model (LoRA) Drive'dan yükleniyor.")
    del model
    torch.cuda.empty_cache()
    model, processor = yukle(LORA_KLASOR)
    tok = getattr(processor, "tokenizer", processor)
    EGITIM_BITTI = True
else:
    EGITIM_BITTI = False
    if hasattr(model, "peft_config"):
        print("Modelde önceki denemeden kalma LoRA var; temiz model yeniden yükleniyor.")
        del model
        torch.cuda.empty_cache()
        model, processor = yukle(MODEL_ADI)
        tok = getattr(processor, "tokenizer", processor)
    model = FastVisionModel.get_peft_model(
        model, finetune_vision_layers=False, finetune_language_layers=True, finetune_attention_modules=True,
        finetune_mlp_modules=True, r=LORA_R, lora_alpha=LORA_R, lora_dropout=0, bias="none", random_state=3407)
    FastVisionModel.for_training(model)
    tok.padding_side = "right"
    try:
        topla = UnslothVisionDataCollator(model, processor, train_on_responses_only=True,
                                          instruction_part="<|im_start|>user\\n", response_part="<|im_start|>assistant\\n")
        print("Yalnızca öğretmen yanıtları üzerinden öğrenilecek.")
    except TypeError:
        topla = UnslothVisionDataCollator(model, processor)
        print("UYARI: Bu Unsloth sürümü yanıt maskelemeyi desteklemiyor; tüm metin üzerinden eğitilecek.")
    # Ön kontrol: metinli ve görselli örnek aynı grupta işlenebiliyor mu?
    ornek_metin = next(i for i, k in enumerate(egitim.kayitlar) if k["tur"] == "metin")
    ornek_gorsel = next(i for i, k in enumerate(egitim.kayitlar) if k["tur"] == "gorsel")
    try:
        topla([egitim[ornek_metin], egitim[ornek_gorsel]])
        print("Karışık (metin + görsel) gruplar destekleniyor. ✔")
    except Exception as e:
        print("Karışık grup desteklenmiyor:", repr(e)[:150], "→ batch 1 ile devam (etkin batch aynı kalır).")
        BIRIKTIRME, BATCH = BATCH * BIRIKTIRME, 1
    alanlar = {f.name for f in dataclasses.fields(SFTConfig)}
    ayar = dict(per_device_train_batch_size=BATCH, per_device_eval_batch_size=BATCH, gradient_accumulation_steps=BIRIKTIRME,
                num_train_epochs=EPOCH, learning_rate=OGRENME_HIZI, warmup_ratio=0.03, lr_scheduler_type="cosine",
                optim="adamw_8bit", weight_decay=0.01, logging_steps=20, save_strategy="steps", save_steps=KAYIT_ADIMI,
                save_total_limit=2, eval_strategy="steps", eval_steps=KAYIT_ADIMI * 4, output_dir=f"{DRIVE_KLASOR}/ara_kayitlar",
                bf16=BF16, fp16=not BF16, report_to="none", seed=3407, remove_unused_columns=False, dataset_text_field="",
                dataset_kwargs={"skip_prepare_dataset": True}, dataloader_num_workers=2)
    ayar["max_length" if "max_length" in alanlar else "max_seq_length"] = MAX_UZUNLUK
    ayar = {k: v for k, v in ayar.items() if k in alanlar}
    from transformers import TrainerCallback

    class KayipYaz(TrainerCallback):
        """Her kayıt adımında (20 adım = BATCH×BİRİKTİRME×20 soru) kaybı ekrana yazar."""
        def on_log(self, args, state, control, logs=None, **kw):
            if logs and "loss" in logs:
                print(f"adım {state.global_step:5d}/{state.max_steps} · eğitim kaybı {logs['loss']:.4f} · öğrenme hızı {logs.get('learning_rate', 0):.2e}")
            if logs and "eval_loss" in logs:
                print(f"adım {state.global_step:5d} · DOĞRULAMA KAYBI {logs['eval_loss']:.4f}")

    try:
        trainer = SFTTrainer(model=model, processing_class=processor, data_collator=topla, train_dataset=egitim,
                             eval_dataset=dogrulama_tam, args=SFTConfig(**ayar), callbacks=[KayipYaz()])
    except TypeError:
        trainer = SFTTrainer(model=model, tokenizer=processor, data_collator=topla, train_dataset=egitim,
                             eval_dataset=dogrulama_tam, args=SFTConfig(**ayar), callbacks=[KayipYaz()])
    devam = bool(glob.glob(f"{DRIVE_KLASOR}/ara_kayitlar/checkpoint-*"))
    adim = len(egitim) // (BATCH * BIRIKTIRME) * EPOCH
    print(f"Eğitim başlıyor: ~{adim} adım" + (" (Drive'daki ara kayıttan devam)" if devam else ""))
    bas = time.time()
    trainer.train(resume_from_checkpoint=devam)
    print(f"Eğitim bitti: {(time.time() - bas) / 3600:.1f} saat")
    model.save_pretrained(LORA_KLASOR)
    processor.save_pretrained(LORA_KLASOR)
    json.dump([x for x in trainer.state.log_history], open(f"{DRIVE_KLASOR}/sonuclar/egitim_gunlugu.json", "w"), indent=1)
    shutil.rmtree(f"{DRIVE_KLASOR}/ara_kayitlar", ignore_errors=True)
    EGITIM_BITTI = True
print("LoRA:", LORA_KLASOR)
''')

kod('''
#@title 10) SONRA sınavı — eğitilmiş model
if "model" not in globals() or "VERI" not in globals():
    raise SystemExit("Önce menüden Çalışma zamanı → Tümünü çalıştır deyin (bu hücre tek başına çalıştırılmamalı).")
sonra = sinav_yap("sonra")
''')

kod('''
#@title 11) Karşılaştırma tablosu (hedef: her derste en az 17/20)
if "model" not in globals() or "VERI" not in globals():
    raise SystemExit("Önce menüden Çalışma zamanı → Tümünü çalıştır deyin (bu hücre tek başına çalıştırılmamalı).")
o, s = ozet(once), ozet(sonra)
ADLAR = {"matematik": "Matematik", "fizik": "Fizik", "kimya": "Kimya", "biyoloji": "Biyoloji", "edebiyat": "Türk Dili ve Edebiyatı",
         "ingilizce": "İngilizce", "cografya": "Coğrafya", "inkilap": "İnkılap Tarihi", "felsefe": "Felsefe", "din": "Din Kültürü",
         "cagdas_tarih": "Çağdaş Türk ve Dünya Tarihi"}
satirlar = ["| Ders | Önce | Sonra | Fark | Hedef (17/20) |", "|---|---:|---:|---:|:---:|"]
tamam = 0
for ders in ADLAR:
    od, on = o.get(ders, [0, 20]); sd, sn = s.get(ders, [0, 20])
    gecti = sd >= HEDEF_DOGRU
    tamam += gecti
    satirlar.append(f"| {ADLAR[ders]} | {od}/{on} | {sd}/{sn} | {sd - od:+d} | {'✅' if gecti else '❌'} |")
ot, st = sum(d for d, _ in o.values()), sum(d for d, _ in s.values())
satirlar.append(f"| **TOPLAM** | **{ot}/220** | **{st}/220** | **{st - ot:+d}** | **{tamam}/11 ders** |")
rapor = "# KampüsAI 100K — önce/sonra sınav karşılaştırması\\n\\n" + "\\n".join(satirlar) + "\\n"
open(f"{DRIVE_KLASOR}/sonuclar/karsilastirma.md", "w", encoding="utf-8").write(rapor)
from IPython.display import Markdown, display
display(Markdown(rapor))
''')

kod('''
#@title 12) 16-bit birleştirilmiş modeli kaydet (50K turlarının başlangıç modeli, ~9 GB)
if "model" not in globals() or "VERI" not in globals():
    raise SystemExit("Önce menüden Çalışma zamanı → Tümünü çalıştır deyin (bu hücre tek başına çalıştırılmamalı).")
BIRLESIK = "/content/kampusai-v1-16bit"
HEDEF_16 = f"{DRIVE_KLASOR}/cikti/kampusai-v1-16bit"
if not os.path.exists(f"{HEDEF_16}/config.json"):
    model.save_pretrained_merged(BIRLESIK, processor, save_method="merged_16bit")
    print("Drive'a kopyalanıyor...")
    shutil.copytree(BIRLESIK, HEDEF_16, dirs_exist_ok=True)
else:
    print("16-bit model Drive'da zaten var.")
    if not os.path.exists(f"{BIRLESIK}/config.json"):
        shutil.copytree(HEDEF_16, BIRLESIK, dirs_exist_ok=True)
print("Tamam:", HEDEF_16)
''')

kod('''
#@title 13) GGUF (Q4_K_M) + mmproj üret — uygulamanın kullandığı biçim (~15-25 dk)
if "model" not in globals() or "VERI" not in globals():
    raise SystemExit("Önce menüden Çalışma zamanı → Tümünü çalıştır deyin (bu hücre tek başına çalıştırılmamalı).")
GGUF = f"{DRIVE_KLASOR}/cikti/gguf"
os.makedirs(GGUF, exist_ok=True)
MODEL_GGUF = f"{GGUF}/{DAGITIM_ADI}-Q4_K_M.gguf"
MMPROJ_GGUF = f"{GGUF}/{DAGITIM_ADI}-mmproj-f16.gguf"
if not os.path.exists("/content/llama.cpp/build/bin/llama-quantize"):
    !git clone --depth 1 https://github.com/ggml-org/llama.cpp /content/llama.cpp
    !pip install -q /content/llama.cpp/gguf-py sentencepiece protobuf
    !cmake -S /content/llama.cpp -B /content/llama.cpp/build -DGGML_CUDA=OFF -DLLAMA_CURL=OFF > /dev/null
    !cmake --build /content/llama.cpp/build --config Release -j 8 --target llama-quantize llama-cli > /dev/null
if not os.path.exists(MODEL_GGUF):
    !python /content/llama.cpp/convert_hf_to_gguf.py {BIRLESIK} --outfile /content/model-f16.gguf --outtype f16
    !/content/llama.cpp/build/bin/llama-quantize /content/model-f16.gguf /content/model-q4km.gguf Q4_K_M
    shutil.copy("/content/model-q4km.gguf", MODEL_GGUF)
if not os.path.exists(MMPROJ_GGUF):
    r = subprocess.run(["python", "/content/llama.cpp/convert_hf_to_gguf.py", BIRLESIK, "--mmproj", "--outfile", "/content/mmproj-f16.gguf", "--outtype", "f16"])
    if r.returncode == 0 and os.path.exists("/content/mmproj-f16.gguf"):
        shutil.copy("/content/mmproj-f16.gguf", MMPROJ_GGUF)
    else:
        print("Projektör dönüştürülemedi; temel modelin projektörü indiriliyor (görme katmanları eğitilmediği için uyumlu).")
        from huggingface_hub import HfApi, hf_hub_download
        adlar = [f for f in HfApi().list_repo_files(MMPROJ_DEPO) if "mmproj" in f.lower() and f.lower().endswith(".gguf")]
        secim = sorted(adlar, key=lambda f: (0 if "f16" in f.lower() and "bf16" not in f.lower() else 1, f))[0]
        shutil.copy(hf_hub_download(MMPROJ_DEPO, secim), MMPROJ_GGUF)
dosyalar = [{"tur": t, "ad": os.path.basename(y), "boyut": os.path.getsize(y), "sha256": sha256(y)} for t, y in (("model", MODEL_GGUF), ("mmproj", MMPROJ_GGUF))]
json.dump({"ad": DAGITIM_ADI, "surum": "v1", "temel_model": MODEL_ADI, "nicemleme": "q4_K_M", "sohbet_sablonu": "qwen", "dosyalar": dosyalar},
          open(f"{GGUF}/{DAGITIM_ADI}.json", "w"), ensure_ascii=False, indent=1)
for d in dosyalar:
    print(f"{d['ad']}: {d['boyut'] / 2**30:.2f} GB")
''')

kod('''
#@title 14) GGUF hızlı deneme (isteğe bağlı) ve özet
try:
    r = subprocess.run(["/content/llama.cpp/build/bin/llama-cli", "-m", MODEL_GGUF, "-no-cnv", "-n", "200", "--temp", "0",
                        "-p", "<|im_start|>user\\n2x + 3 = 11 ise x kaçtır? Son satırda 'Sonuç: ...' yaz.<|im_end|>\\n<|im_start|>assistant\\n" + DUSUNME_ONEKI],
                       capture_output=True, text=True, timeout=600)
    print(r.stdout[-800:])
except Exception as e:
    print("Deneme atlandı:", e)
print("\\n================ BİTTİ ================")
print("Drive → KampusAI klasöründe:")
print("  sonuclar/karsilastirma.md        önce/sonra tablosu")
print("  cikti/gguf/                      uygulama için model + mmproj + manifest")
print("  cikti/kampusai-v1-16bit/         50K turlarının başlangıç modeli")
print("  cikti/lora-v1/                   LoRA adaptörü")
''')

nb = {"cells": HUCRELER, "metadata": {"accelerator": "GPU", "colab": {"provenance": [], "gpuType": "A100", "machine_shape": "hm"},
                                       "kernelspec": {"display_name": "Python 3", "name": "python3"}, "language_info": {"name": "python"}},
      "nbformat": 4, "nbformat_minor": 0}
with open(sys.argv[1], "w", encoding="utf-8") as f:
    json.dump(nb, f, ensure_ascii=False, indent=1)
print("Defter yazıldı:", sys.argv[1], f"({len(HUCRELER)} hücre)")
