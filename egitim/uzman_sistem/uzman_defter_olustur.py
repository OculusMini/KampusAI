"""KampüsAI uzman (LoRA adaptörü) Colab eğitim defterini üretir: python uzman_defter_olustur.py <çıktı.ipynb>

Tek defter, 4 uzman: UZMAN = "otomatik" her çalıştırmada Drive'da henüz bitmemiş ilk uzmanı (mat → fen → edb → sos) seçer.
Akış: kurulum → veri → temel model → ÖNCE sınavı (önbellekten) → DAMITMA (sayısal sorulara temel modelin doğru çıkan
uzun çözümleri + genel sohbet koruma yanıtları) → eğitim (her 25 adımda kayıp, erken durdurma, en iyi kayıt) →
SONRA sınavı (uzmanın dersleri) → karşılaştırma → LoRA GGUF (uygulama için) → özet.
"""
import json
import sys

HUCRELER = []


def md(metin):
    HUCRELER.append({"cell_type": "markdown", "metadata": {}, "source": metin.strip("\n").splitlines(True)})


def kod(metin):
    HUCRELER.append({"cell_type": "code", "metadata": {}, "execution_count": None, "outputs": [], "source": metin.strip("\n").splitlines(True)})


KORUMA = '''
if "model" not in globals() or "VERI" not in globals():
    raise SystemExit("Önce menüden Çalışma zamanı → Tümünü çalıştır deyin (bu hücre tek başına çalıştırılmamalı).")
'''.strip("\n")

md("""
# KampüsAI — Ders uzmanı (LoRA) eğitim defteri

Bu defter **tek seferde bir uzman** eğitir: Matematik (`mat`), Fen (`fen`), Edebiyat (`edb`) veya Sosyal (`sos`).
`UZMAN = "otomatik"` olarak bırakırsanız sıradaki, henüz eğitilmemiş uzmanı kendisi seçer. Dört kez **Tümünü çalıştır**
deyince dört uzman da hazır olur.

Sırayla şunları yapar:
1. **Kurulum ve veri:** Drive'daki `KampusAI/KampusAI-Uzman-veri.zip` dosyasını açar ve sağlamasını denetler.
2. **Önce sınavı:** Temel modelin puanları Drive'da zaten varsa oradan okunur, yoksa yeniden yapılır.
3. **Damıtma:** Matematik ve fen hesap sorularında temel model her soruyu **adım adım** çözer. Yalnızca **doğru** çıkan
   çözümler eğitime alınır. Ayrıca genel sohbet sorularına temel modelin yanıtları üretilir (koruma payı). Sonuçlar
   Drive'a kaydedilir; kesilirse kaldığı yerden devam eder.
4. **Eğitim:** Eğitim kaybı **her 25 adımda** bir ekrana yazılır. Doğrulama kaybı iki ölçüm üst üste kötüleşirse eğitim
   erken durur ve **en iyi kayıt** seçilir.
5. **Sonra sınavı ve karşılaştırma:** Uzmanın derslerinde temel, 100K v1 ve uzman karşılaştırılır.
6. **Uygulama dosyası:** Adaptör `kampusai-<uzman>-lora.gguf` olarak Drive'a yazılır (~100–150 MB).

**Nasıl çalıştırılır:**
- Menüden **Çalışma zamanı → Çalışma zamanı türünü değiştir → A100 GPU** seçin; A100 yoksa L4.
- Ardından **Çalışma zamanı → Tümünü çalıştır**.
- Bir hücre "oturumu yeniden başlatın" derse aynı menüden yine **Tümünü çalıştır** deyin; biten adımlar atlanır.
""")

kod('''
#@title 1) Ayarlar
UZMAN        = "otomatik"          # "otomatik" | "mat" | "fen" | "edb" | "sos"
DRIVE_KLASOR = "/content/drive/MyDrive/KampusAI"
VERI_ZIP     = "KampusAI-Uzman-veri.zip"
MODEL_ADI    = "unsloth/Qwen3.5-4B"
YEDEK_MODEL  = "Qwen/Qwen3.5-4B"
LORA_R       = 32
OGRENME_HIZI = 5e-5                # 100K'daki 1e-4'ün yarısı: daha az ezber
EPOCH        = 1
MAX_UZUNLUK  = 3072
KAYIT_ADIMI  = 400                 # kaç adımda bir Drive'a kayıt + doğrulama ölçümü
KAYIP_ADIMI  = 25                  # eğitim kaybı kaç adımda bir yazılsın
DIGER_PAY    = 0.10                # koruma: diğer gruplardan soru oranı
GENEL_TEKRAR = 2                   # koruma: genel sohbet örneklerinin tekrar sayısı
DAMITMA_DERS = {"mat": [], "fen": [], "edb": [], "sos": []}   # damıtma KAPALI (Drive'da daha önce kabul edilen çözümler yine kullanılır)
DAMITMA_AZAMI = None               # None = hepsi; süre kısıtı varsa sayı yazın (ör. 15000)
UZMANLAR     = ["mat", "fen", "edb", "sos"]
GRUP_DERS    = {"mat": ["matematik"], "fen": ["fizik", "kimya", "biyoloji"], "edb": ["edebiyat"],
                "sos": ["inkilap", "cagdas_tarih", "cografya", "felsefe", "din"]}
''')

kod('''
#@title 2) Drive'ı bağla, uzmanı seç, ekran kartını kontrol et
import os, json, time, subprocess, shutil, glob, re, hashlib, random
from google.colab import drive
drive.mount("/content/drive")
for alt in ["sonuclar", "uzman", "uzman/damitma", "cikti/gguf-uzman"]:
    os.makedirs(f"{DRIVE_KLASOR}/{alt}", exist_ok=True)
def bitti_mi(u):
    return os.path.exists(f"{DRIVE_KLASOR}/cikti/gguf-uzman/kampusai-{u}-lora.gguf")
if UZMAN == "otomatik":
    kalan = [u for u in UZMANLAR if not bitti_mi(u)]
    if not kalan:
        raise SystemExit("Dört uzman da hazır (Drive → KampusAI/cikti/gguf-uzman). Yapılacak eğitim kalmadı. 🎉")
    UZMAN = kalan[0]
print(f">>> Bu oturumda eğitilecek uzman: {UZMAN}  ({', '.join(GRUP_DERS[UZMAN])})")
print("    Hazır uzmanlar:", [u for u in UZMANLAR if bitti_mi(u)] or "henüz yok")
U_KLASOR = f"{DRIVE_KLASOR}/uzman/{UZMAN}"
os.makedirs(U_KLASOR, exist_ok=True)
gpu = subprocess.run(["nvidia-smi", "--query-gpu=name,memory.total", "--format=csv,noheader"], capture_output=True, text=True).stdout.strip()
print("Ekran kartı:", gpu or "YOK")
if not gpu:
    raise SystemExit("GPU yok! Çalışma zamanı → Çalışma zamanı türünü değiştir → A100 (yoksa L4) seçip tekrar Tümünü çalıştırın.")
import torch
BF16 = torch.cuda.is_bf16_supported()
DORT_BIT = False
if "A100" in gpu or "H100" in gpu:
    PROFIL, BATCH, BIRIKTIRME, URETIM_BATCH = "buyuk", 8, 2, 64
elif "L4" in gpu or "A10" in gpu:
    PROFIL, BATCH, BIRIKTIRME, URETIM_BATCH = "orta", 2, 8, 32
else:
    PROFIL, BATCH, BIRIKTIRME, URETIM_BATCH = "kucuk", 1, 16, 8
    DORT_BIT = True
    MAX_UZUNLUK = min(MAX_UZUNLUK, 2048)
    print("UYARI: Bu kart yavaş; A100 veya L4 önerilir. 4-bit, fp16 ve 2048 token sınırıyla devam ediliyor.")
print(f"Profil: {PROFIL} · eğitim batch {BATCH}×{BIRIKTIRME} = {BATCH * BIRIKTIRME} · üretim batch {URETIM_BATCH} · bf16: {BF16}")
print(f"Drive'da boş alan: {shutil.disk_usage(DRIVE_KLASOR).free / 2**30:.1f} GB (en az ~3 GB yeterli)")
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
VERI = "/content/uzman"
if not os.path.exists(f"{VERI}/{UZMAN}/egitim.jsonl"):
    kaynak = f"{DRIVE_KLASOR}/{VERI_ZIP}"
    if not os.path.exists(kaynak):
        raise SystemExit(f"{kaynak} bulunamadı. {VERI_ZIP} dosyasını Drive'daki KampusAI klasörüne yükleyin.")
    print("ZIP kopyalanıyor ve açılıyor (~3-6 dk)...")
    shutil.copy(kaynak, "/content/uzman.zip")
    !unzip -q -o /content/uzman.zip -d /content
    os.remove("/content/uzman.zip")
def sha256(yol):
    h = hashlib.sha256()
    with open(yol, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()
for g in UZMANLAR:
    m = json.load(open(f"{VERI}/{g}/manifest.json", encoding="utf-8"))
    for ad, s in m["sha256"].items():
        if sha256(f"{VERI}/{g}/{ad}") != s:
            raise SystemExit(f"{g}/{ad} bozuk; ZIP'i Drive'a yeniden yükleyin.")
    print(f"✔ {g}: {m['kayit']} kayıt · görsel {m['gorsel']} · beceri payı %{100 * m['beceri_orani']:.0f}")
''')

kod('''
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
print("Model yüklendi:", MODEL_ADI, "·", torch.cuda.get_device_name(0))
def sablon(mesajlar, uret=False):
    return processor.apply_chat_template(mesajlar, tokenize=False, add_generation_prompt=uret, enable_thinking=False)
_d = [{"role": "system", "content": [{"type": "text", "text": "S"}]}, {"role": "user", "content": [{"type": "text", "text": "U"}]}]
_istem = sablon(_d, uret=True)
_tam = sablon(_d + [{"role": "assistant", "content": [{"type": "text", "text": "C"}]}])
DUSUNME_ONEKI = ""
if not _tam.startswith(_istem):
    ek = _istem.split("<|im_start|>assistant\\n")[-1]
    if sablon(_d + [{"role": "assistant", "content": [{"type": "text", "text": ek + "C"}]}]).startswith(_istem):
        DUSUNME_ONEKI = ek
print("Yanıt öneki:", repr(DUSUNME_ONEKI) if DUSUNME_ONEKI else "(gerekmiyor)")
''')

kod('''
#@title 6) Üretim ve sınav fonksiyonları
UZMAN_RESIM = {}                                  # görsel yolu → hangi grup klasöründe (diğer grupların koruma örnekleri için)
def resim(yol):
    if yol.startswith("sinav/"):
        return Image.open(f"{VERI}/{yol}").convert("RGB")
    return Image.open(f"{VERI}/{UZMAN_RESIM.get(yol, UZMAN)}/{yol}").convert("RGB")

def cevap_harfi(metin):
    m = re.findall(r"Doğru cevap\\s*[:：]\\s*\\**\\s*\\(?([A-E])\\b", metin)
    if m:
        return m[-1]
    m = re.findall(r"(?:cevap|yanıt)[^A-Za-z]{0,20}\\b([A-E])\\)", metin, flags=re.I)
    return m[-1] if m else None

def temizle(y):
    return re.sub(r"<think>.*?</think>\\s*", "", y, flags=re.S).strip()

def uret(mesaj_listeleri, max_yeni=1536, kesik_at=False):
    """mesaj_listeleri: [[{role, content:[...]}...], ...] → üretilen yanıt metinleri (açgözlü)."""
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
    pad = tok.pad_token_id if tok.pad_token_id is not None else -1
    sonuc = []
    for satir, metin in zip(yeni, tok.batch_decode(yeni, skip_special_tokens=True)):
        kesik = int((satir != pad).sum()) >= max_yeni          # token sınırına dayandı → yanıt yarıda kesilmiş olabilir
        sonuc.append(None if (kesik and kesik_at) else temizle(metin))
    return sonuc

def sinav_yap(etiket, dersler=None, batch=16):
    yol = f"{DRIVE_KLASOR}/sonuclar/sinav_{etiket}.jsonl"
    if os.path.exists(yol):
        print(f"'{etiket}' sınavı daha önce yapılmış, sonuçlar okunuyor.")
        return [json.loads(l) for l in open(yol, encoding="utf-8")]
    sorular = [json.loads(l) for l in open(f"{VERI}/sinav/sinav_220.jsonl", encoding="utf-8")]
    if dersler:
        sorular = [s for s in sorular if s["ders"] in dersler]
    sonuc, bas = [], time.time()
    metinli = [s for s in sorular if not any(p["type"] == "image" for p in s["messages"][1]["content"])]
    gorselli = [s for s in sorular if s not in metinli]
    for i in range(0, len(metinli), batch):
        grup = metinli[i:i + batch]
        for s, y in zip(grup, uret([s["messages"][:2] for s in grup])):
            sonuc.append({"id": s["id"], "ders": s["ders"], "cevap": s["cevap"], "tahmin": cevap_harfi(y), "yanit": y})
        print(f"  {len(sonuc)}/{len(sorular)} ({time.time() - bas:.0f} sn)")
    for s in gorselli:
        y = uret([s["messages"][:2]])[0]
        sonuc.append({"id": s["id"], "ders": s["ders"], "cevap": s["cevap"], "tahmin": cevap_harfi(y), "yanit": y})
    print(f"  {len(sonuc)}/{len(sorular)} bitti ({time.time() - bas:.0f} sn)")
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

kod(f'''
#@title 7) ÖNCE sınavı — temel model (Drive'da varsa okunur)
{KORUMA}
once = sinav_yap("once")
o = ozet(once)
for ders in GRUP_DERS[UZMAN]:
    d, n = o.get(ders, [0, 0])
    print(f"{{ders:14s}} {{d:2d}}/{{n}}")
''')

kod(f'''
#@title 8) DAMITMA — temel modelin adım adım çözümleri (yalnızca doğru olanlar) + genel sohbet koruması
{KORUMA}
def damit_duzelt(y):
    """Model yanıtını uygulama biçimine getirir: son iki satır 'Sonuç: …' ve 'Doğru cevap: X' (kalın yazı vb. temizlenir).
    Biçim kurulamıyorsa ya da birden çok 'Doğru cevap' varsa None."""
    if len(re.findall(r"Doğru cevap\\s*\\**\\s*[:：]", y)) != 1:
        return None
    m = re.search(r"\\**\\s*Doğru cevap\\s*\\**\\s*[:：]\\s*\\**\\s*\\(?([A-E])\\b", y)
    if not m:
        return None
    govde = y[:m.start()].rstrip().rstrip("*").rstrip()
    satirlar = govde.split("\\n")
    i = max((j for j, l in enumerate(satirlar) if re.search(r"Sonuç\\s*\\**\\s*[:：]", l)), default=None)
    if i is None:
        return None
    sonuc = re.sub(r"^[\\s*#>-]*Sonuç\\s*\\**\\s*[:：]\\s*\\**\\s*", "", satirlar[i]).strip().strip("*").strip()
    if not sonuc:
        return None
    on = "\\n".join(satirlar[:i]).rstrip()
    return (on + "\\n\\n" if on else "") + f"Sonuç: {{sonuc}}\\nDoğru cevap: {{m.group(1)}}"

def oku(yol):
    """Satır satır okur; kesintide yarım yazılmış son satır atlanır."""
    out = []
    if os.path.exists(yol):
        for l in open(yol, encoding="utf-8"):
            try:
                out.append(json.loads(l))
            except json.JSONDecodeError:
                pass
    return out
def satir_sonu_duzelt(yol):
    if os.path.exists(yol) and os.path.getsize(yol) > 0:
        with open(yol, "rb") as f:
            f.seek(-1, 2)
            if f.read(1) != b"\\n":
                with open(yol, "a", encoding="utf-8") as g:
                    g.write("\\n")
egitim_kayit = oku(f"{{VERI}}/{{UZMAN}}/egitim.jsonl")
DAM_YOL = f"{{DRIVE_KLASOR}}/uzman/damitma/{{UZMAN}}.jsonl"
yapilan = {{r["id"]: r for r in oku(DAM_YOL)}}
adaylar = [k for k in egitim_kayit if k["ders"] in DAMITMA_DERS[UZMAN] and k["mod"] == "normal"]
if DAMITMA_AZAMI:
    random.Random(11).shuffle(adaylar)
    adaylar = adaylar[:DAMITMA_AZAMI]
kalan = [k for k in adaylar if k["id"] not in yapilan]
print(f"Damıtma: {{len(adaylar)}} soru · tamamlanan {{len(yapilan)}} · kalan {{len(kalan)}}")
bas, islenen = time.time(), 0
metinli = sorted([k for k in kalan if k["tur"] == "metin"], key=lambda k: len(k["messages"][1]["content"][-1]["text"]))
gorselli = [k for k in kalan if k["tur"] == "gorsel"]
satir_sonu_duzelt(DAM_YOL)
with open(DAM_YOL, "a", encoding="utf-8") as f:
    for liste, b in ((metinli, URETIM_BATCH), (gorselli, max(4, URETIM_BATCH // 4))):
        for i in range(0, len(liste), b):
            grup = liste[i:i + b]
            for k, y in zip(grup, uret([k["messages"][:2] for k in grup], max_yeni=1536, kesik_at=True)):
                y = damit_duzelt(y or "")
                iyi = bool(y) and cevap_harfi(y) == k["cevap"] and len(y) < 6000
                r = {{"id": k["id"], "dogru": iyi, "yanit": y if iyi else ""}}
                yapilan[k["id"]] = r
                f.write(json.dumps(r, ensure_ascii=False) + "\\n")
            f.flush()
            islenen += len(grup)
            gecen = time.time() - bas
            kabul = sum(r["dogru"] for r in yapilan.values())
            print(f"  {{len(yapilan)}}/{{len(adaylar)}} · kabul %{{100 * kabul / max(1, len(yapilan)):.0f}} · "
                  f"kalan ~{{(len(kalan) - islenen) * gecen / max(1, islenen) / 3600:.1f}} saat")
kabul = sum(r["dogru"] for r in yapilan.values())
print(f"Damıtma tamam: {{kabul}}/{{len(adaylar)}} çözüm kabul edildi (%{{100 * kabul / max(1, len(adaylar)):.0f}}).")

GENEL_YOL = f"{{DRIVE_KLASOR}}/uzman/damitma/genel.jsonl"
genel = oku(GENEL_YOL)
if not genel:
    istemler = [json.loads(l)["istem"] for l in open(f"{{VERI}}/genel_istemler.jsonl", encoding="utf-8")]
    sistem = next(k for k in egitim_kayit if k["mod"] == "normal")["messages"][0]
    for i in range(0, len(istemler), URETIM_BATCH):
        grup = istemler[i:i + URETIM_BATCH]
        msjs = [[sistem, {{"role": "user", "content": [{{"type": "text", "text": s}}]}}] for s in grup]
        for s, y in zip(grup, uret(msjs, max_yeni=700, kesik_at=True)):
            if y and len(y) < 3500:                     # yarıda kesilenler uret(..., kesik_at=True) ile zaten None döner
                genel.append({{"istem": s, "yanit": y}})
    with open(GENEL_YOL, "w", encoding="utf-8") as f:
        for r in genel:
            f.write(json.dumps(r, ensure_ascii=False) + "\\n")
print("Genel sohbet koruma örneği:", len(genel))
''')

kod(f'''
#@title 9) Eğitim verisini hazırla (uzman verisi + damıtılmış çözümler + koruma payı)
{KORUMA}
dam = {{r["id"]: r["yanit"] for r in oku(DAM_YOL) if r["dogru"]}}
degisen = 0
for k in egitim_kayit:
    if k["id"] in dam:
        k["messages"][2]["content"] = [{{"type": "text", "text": dam[k["id"]]}}]
        degisen += 1
r = random.Random(3407)
diger = []
for g in UZMANLAR:
    if g != UZMAN:
        L = oku(f"{{VERI}}/{{g}}/egitim.jsonl")
        r.shuffle(L)
        diger += L[: int(len(egitim_kayit) * DIGER_PAY / 3)]
        for k in L:
            for p in k["messages"][1]["content"]:
                if p["type"] == "image":
                    UZMAN_RESIM[p["image"]] = g
sistem = next(k for k in egitim_kayit if k["mod"] == "normal")["messages"][0]
sohbet = [{{"id": f"genel-{{i}}", "tur": "metin", "messages": [sistem, {{"role": "user", "content": [{{"type": "text", "text": x["istem"]}}]}},
           {{"role": "assistant", "content": [{{"type": "text", "text": x["yanit"]}}]}}]}} for i, x in enumerate(genel)] * GENEL_TEKRAR
tum = egitim_kayit + diger + sohbet
r.shuffle(tum)

class KampusVeri(list):
    """Görseller her örnek istendiğinde yüklenir."""
    def __init__(self, kayitlar):
        super().__init__()
        self.kayitlar = kayitlar
    def __len__(self):
        return len(self.kayitlar)
    def __iter__(self):
        return (self[i] for i in range(len(self)))
    def __getitem__(self, i):
        if isinstance(i, slice):
            return [self[j] for j in range(*i.indices(len(self)))]
        msj = []
        for m in self.kayitlar[i]["messages"]:
            parca = []
            for p in m["content"]:
                if p["type"] == "image":
                    parca.append({{"type": "image", "image": resim(p["image"])}})
                else:
                    metin = p["text"]
                    if m["role"] == "assistant" and DUSUNME_ONEKI:
                        metin = DUSUNME_ONEKI + metin
                    parca.append({{"type": "text", "text": metin}})
            msj.append({{"role": m["role"], "content": parca}})
        return {{"messages": msj}}

egitim = KampusVeri(tum)
dl = oku(f"{{VERI}}/{{UZMAN}}/dogrulama.jsonl")
random.Random(7).shuffle(dl)
dogrulama = KampusVeri(dl[:400])
print(f"Eğitim: {{len(egitim)}} örnek = uzman {{len(egitim_kayit)}} (damıtılmış çözüm {{degisen}}) + diğer gruplar {{len(diger)}} + sohbet {{len(sohbet)}}")
print("Doğrulama:", len(dogrulama))
''')

kod(f'''
#@title 10) EĞİTİM — kayıp her 25 adımda yazılır; kopsa bile tekrar çalıştırınca kaldığı yerden devam eder
{KORUMA}
from unsloth.trainer import UnslothVisionDataCollator
from trl import SFTTrainer, SFTConfig
from transformers import TrainerCallback, EarlyStoppingCallback
import dataclasses

LORA_KLASOR = f"{{U_KLASOR}}/lora"
ARA = f"{{U_KLASOR}}/ara_kayitlar"
if os.path.exists(f"{{LORA_KLASOR}}/adapter_config.json"):
    print("Bu uzmanın eğitimi daha önce tamamlanmış; LoRA Drive'dan yükleniyor.")
    del model
    torch.cuda.empty_cache()
    model, processor = yukle(LORA_KLASOR)
    tok = getattr(processor, "tokenizer", processor)
else:
    if hasattr(model, "peft_config"):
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
    except TypeError:
        topla = UnslothVisionDataCollator(model, processor)
        print("UYARI: yanıt maskeleme desteklenmiyor; tüm metin üzerinden eğitilecek.")
    try:
        i_m = next(i for i, k in enumerate(egitim.kayitlar) if k["tur"] == "metin")
        i_g = next(i for i, k in enumerate(egitim.kayitlar) if k["tur"] == "gorsel")
        topla([egitim[i_m], egitim[i_g]])
    except StopIteration:
        pass
    except Exception as e:
        print("Karışık grup desteklenmiyor:", repr(e)[:150], "→ batch 1 (etkin batch aynı).")
        BIRIKTIRME, BATCH = BATCH * BIRIKTIRME, 1
    alanlar = {{f.name for f in dataclasses.fields(SFTConfig)}}
    ayar = dict(per_device_train_batch_size=BATCH, per_device_eval_batch_size=BATCH, gradient_accumulation_steps=BIRIKTIRME,
                num_train_epochs=EPOCH, learning_rate=OGRENME_HIZI, warmup_ratio=0.05, lr_scheduler_type="cosine",
                optim="adamw_8bit", weight_decay=0.01, logging_steps=KAYIP_ADIMI, save_strategy="steps", save_steps=KAYIT_ADIMI,
                save_total_limit=3, eval_strategy="steps", eval_steps=KAYIT_ADIMI, load_best_model_at_end=True,
                metric_for_best_model="eval_loss", greater_is_better=False, output_dir=ARA,
                bf16=BF16, fp16=not BF16, report_to="none", seed=3407, remove_unused_columns=False, dataset_text_field="",
                dataset_kwargs={{"skip_prepare_dataset": True}}, dataloader_num_workers=2)
    ayar["max_length" if "max_length" in alanlar else "max_seq_length"] = MAX_UZUNLUK
    ayar = {{k: v for k, v in ayar.items() if k in alanlar}}

    class KayipYaz(TrainerCallback):
        """Her 25 adımda eğitim kaybını, her kayıt adımında doğrulama kaybını yazar."""
        def on_log(self, args, state, control, logs=None, **kw):
            if logs and "loss" in logs:
                print(f"adım {{state.global_step:5d}}/{{state.max_steps}} · eğitim kaybı {{logs['loss']:.4f}} · öğrenme hızı {{logs.get('learning_rate', 0):.2e}}")
            if logs and "eval_loss" in logs:
                print(f"adım {{state.global_step:5d}} · DOĞRULAMA KAYBI {{logs['eval_loss']:.4f}}")

    geri = [KayipYaz(), EarlyStoppingCallback(early_stopping_patience=2)]
    try:
        trainer = SFTTrainer(model=model, processing_class=processor, data_collator=topla, train_dataset=egitim,
                             eval_dataset=dogrulama, args=SFTConfig(**ayar), callbacks=geri)
    except TypeError:
        trainer = SFTTrainer(model=model, tokenizer=processor, data_collator=topla, train_dataset=egitim,
                             eval_dataset=dogrulama, args=SFTConfig(**ayar), callbacks=geri)
    devam = bool(glob.glob(f"{{ARA}}/checkpoint-*"))
    print(f"Eğitim başlıyor ({{UZMAN}}): ~{{len(egitim) // (BATCH * BIRIKTIRME) * EPOCH}} adım" + (" (ara kayıttan devam)" if devam else ""))
    bas = time.time()
    trainer.train(resume_from_checkpoint=devam)
    print(f"Eğitim bitti: {{(time.time() - bas) / 3600:.1f}} saat · en iyi doğrulama kaybı: {{trainer.state.best_metric}}")
    model.save_pretrained(LORA_KLASOR)
    processor.save_pretrained(LORA_KLASOR)
    json.dump(trainer.state.log_history, open(f"{{U_KLASOR}}/egitim_gunlugu.json", "w"), indent=1)
    shutil.rmtree(ARA, ignore_errors=True)
print("LoRA:", LORA_KLASOR)
''')

kod(f'''
#@title 11) SONRA sınavı — uzmanın dersleri
{KORUMA}
sonra = sinav_yap(f"sonra_{{UZMAN}}", dersler=GRUP_DERS[UZMAN])
''')

kod(f'''
#@title 12) Karşılaştırma: temel · 100K v1 · uzman
{KORUMA}
o, s = ozet(once), ozet(sonra)
v1 = ozet([json.loads(l) for l in open(f"{{DRIVE_KLASOR}}/sonuclar/sinav_sonra.jsonl", encoding="utf-8")]) \\
     if os.path.exists(f"{{DRIVE_KLASOR}}/sonuclar/sinav_sonra.jsonl") else {{}}
satirlar = ["| Ders | Temel | 100K v1 | Uzman | Uzman ≥ temel? |", "|---|---:|---:|---:|:---:|"]
for ders in GRUP_DERS[UZMAN]:
    od = o.get(ders, [0, 20])[0]; vd = v1.get(ders, ["-", 20])[0]; sd = s.get(ders, [0, 20])[0]
    satirlar.append(f"| {{ders}} | {{od}}/20 | {{vd}}/20 | {{sd}}/20 | {{'✅' if sd >= od else '❌ (bu derste temel model kullanılır)'}} |")
rapor = f"# Uzman `{{UZMAN}}` — sınav karşılaştırması\\n\\n" + "\\n".join(satirlar) + "\\n"
open(f"{{DRIVE_KLASOR}}/sonuclar/uzman_{{UZMAN}}.md", "w", encoding="utf-8").write(rapor)
from IPython.display import Markdown, display
display(Markdown(rapor))
''')

kod(f'''
#@title 13) Uygulama için LoRA GGUF dosyası (~5-10 dk)
{KORUMA}
CIKTI = f"{{DRIVE_KLASOR}}/cikti/gguf-uzman/kampusai-{{UZMAN}}-lora.gguf"
if not os.path.exists("/content/llama.cpp/convert_lora_to_gguf.py"):
    !git clone --depth 1 https://github.com/ggml-org/llama.cpp /content/llama.cpp
    !pip install -q /content/llama.cpp/gguf-py sentencepiece protobuf
from huggingface_hub import snapshot_download
TEMEL_YOL = snapshot_download(MODEL_ADI, allow_patterns=["*.json", "*.safetensors", "*.model", "*.txt", "*.jinja"])
if not os.path.exists(CIKTI):
    r = subprocess.run(["python", "/content/llama.cpp/convert_lora_to_gguf.py", LORA_KLASOR, "--base", TEMEL_YOL,
                        "--outfile", "/content/lora.gguf", "--outtype", "f16"], capture_output=True, text=True)
    print(r.stdout[-1500:], r.stderr[-1500:])
    if r.returncode != 0 or not os.path.exists("/content/lora.gguf"):
        raise SystemExit("LoRA GGUF dönüştürülemedi; yukarıdaki hata çıktısını Claude'a gönderin. (LoRA Drive'da güvende: " + LORA_KLASOR + ")")
    shutil.copy("/content/lora.gguf", CIKTI)
bilgi = {{"uzman": UZMAN, "dersler": GRUP_DERS[UZMAN], "temel_model": MODEL_ADI, "lora_r": LORA_R, "dosya": os.path.basename(CIKTI),
          "boyut": os.path.getsize(CIKTI), "sha256": sha256(CIKTI)}}
json.dump(bilgi, open(CIKTI.replace(".gguf", ".json"), "w"), ensure_ascii=False, indent=1)
print(f"{{bilgi['dosya']}}: {{bilgi['boyut'] / 2**20:.0f}} MB ✔")
''')

kod('''
#@title 14) Özet
hazir = [u for u in UZMANLAR if bitti_mi(u)]
print("================ BU UZMAN BİTTİ:", UZMAN, "================")
print("Hazır uzmanlar:", hazir)
kalan = [u for u in UZMANLAR if u not in hazir]
if kalan:
    print(f"Sıradaki: {kalan[0]} → 15. hücre (otomatik devam) bunu kendiliğinden başlatır.")
else:
    print("Dört uzman da hazır! Drive → KampusAI/cikti/gguf-uzman klasörünü Claude'a bildirin.")
''')

import base64 as _b64
_KODLAR = [_b64.b64encode("".join(HUCRELER[i]["source"]).encode("utf-8")).decode() for i in (2, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14)]
kod("""
#@title 15) OTOMATİK DEVAM — kalan uzmanları sırayla, hiç durmadan eğitir
OTOMATIK_DEVAM = True        # False yaparsanız her uzmandan sonra durur
import gc, base64
HUCRE_KODLARI = [base64.b64decode(x).decode("utf-8") for x in """ + repr(_KODLAR) + """]
if OTOMATIK_DEVAM:
    while True:
        kalan = [u for u in UZMANLAR if not bitti_mi(u)]
        if not kalan:
            print("Dört uzman da hazır! Drive → KampusAI/cikti/gguf-uzman 🎉")
            break
        print(f"\\n################ Sıradaki uzman: {kalan[0]} ################\\n")
        for ad in ["trainer", "topla", "model", "processor", "tok", "egitim", "dogrulama", "tum", "diger", "egitim_kayit", "sonra"]:
            globals().pop(ad, None)
        gc.collect(); torch.cuda.empty_cache()
        UZMAN = "otomatik"
        basarili = True
        for kodu in HUCRE_KODLARI:
            r = get_ipython().run_cell(kodu)
            if not r.success:
                basarili = False
                break
        if not basarili:
            print("Bir adım hata verdi. Ekran görüntüsünü Claude'a gönderin; 'Tümünü çalıştır' derseniz kaldığı yerden devam eder.")
            break
""")

nb = {"cells": HUCRELER, "metadata": {"accelerator": "GPU", "colab": {"provenance": [], "gpuType": "A100", "machine_shape": "hm"},
                                       "kernelspec": {"display_name": "Python 3", "name": "python3"}, "language_info": {"name": "python"}},
      "nbformat": 4, "nbformat_minor": 0}
with open(sys.argv[1], "w", encoding="utf-8") as f:
    json.dump(nb, f, ensure_ascii=False, indent=1)
print("Defter yazıldı:", sys.argv[1], f"({len(HUCRELER)} hücre)")
