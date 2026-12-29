# KampüsAI 120K — Türkçe Veri Seti ve Colab İnce Ayar Planı (Qwen3.5-4B)

Tarih: 18.12.2026 · Durum: **ONAY BEKLİYOR** — Adım 1 kullanıcı onayından sonra başlar.

---

## 0. Kısa sonuç

| Konu | Karar |
|---|---|
| Başlangıç modeli | `Qwen/Qwen3.5-4B` (sonradan eğitilmiş / instruct) — Unsloth kopyası `unsloth/Qwen3.5-4B`. **Base önerilmez.** |
| Eğitim yöntemi | Tek aşama, bf16 LoRA (L4 / A100), 1 epoch (2. epoch yalnızca koşulluysa), yalnızca yanıt kaybı, 25 adımda bir kayıp, Drive'a checkpoint ve otomatik devam |
| Görsel sorular | Kodla çizilen **gerçek PNG** + çizimin kaynağı olan **JSON tanımı**; görme katmanları dondurulur → uygulamadaki `mmproj-F16.gguf` aynen kullanılır |
| 20K bilgi | Ham ve değişmez metin `bilgi_tabani.jsonl`'de saklanır; eğitimde **soru akışına serpiştirilir** (ayrı "Aşama 1" yok) |
| Çıktı | `kampusai-v1-16bit` (50K zinciri için) + `Q4_K_M` GGUF (uygulama için). 50K mekanizmasının kodu değişmez; yalnızca bir ayar satırı yeni veriyi göstermeli |
| Değiştirme kapısı | Hızlı 20'de ≥17/20 **ve** 220'lik kapalı sınavda temelden kesin yüksek **ve** görülmemiş şablon testinde anlamlı üstünlük **ve** hiçbir derste gerileme yok **ve** sevk edilecek GGUF'ta da üstünlük |

---

## 1. Mevcut sistemde incelenenler (salt okuma)

| Konu | Bulgu | Plana etkisi |
|---|---|---|
| Uygulamadaki model | `desktop/device.js`: `unsloth/Qwen3.5-4B-GGUF` → `Qwen3.5-4B-Q4_K_M.gguf` (2,74 GB) + `mmproj-F16.gguf` (672 MB); `llama-server --jinja --reasoning off` | Hedef biçim **GGUF Q4_K_M + F16 mmproj**. Düşünme kapalı → çözüm adımları görünür yanıtta olmalı; eğitimde `enable_thinking=False` |
| Android | `mobile/native/DeviceAi.java`: aynı llama-server, `--jinja` | Tek GGUF iki platformda da çalışır |
| 50K döngüsü | `egitim/scripts/tur50k.py`: zincirin başı `modeller/kampusai-v1-16bit` (config.json'lı birleştirilmiş 16-bit HF klasörü), `--v1-kaydet` ile yazılır; her tur önceki 16-bit modelden `adim3_egit.py` (LoRA) → `adim4_ollama.py` (GGUF) | Yeni model **birleştirilmiş 16-bit klasör** olarak da dışa aktarılır |
| Zincir durumu | `modeller/surum_zinciri.json` yok; eski 100K v1 zincire hiç yazılmadı | Yeni 120K modeli **v1** yuvasına temiz oturur; eski 100K v1 kullanılmaz |
| Tekrar oynatma | `ayarlar.json → tekrar_oynatma_kaynagi = veri/colab-100k/birlesik/egitim.jsonl`; `metne_cevir()` parçalı içerikli `messages` bekler, görselli kayıtları atlar | Kayıt şeması aynen korunur; yalnızca bu ayar yeni eğitim dosyasını göstermeli |
| Kapalı sınav | `sinav_220.jsonl`: 11 ders × 20 soru. Eğitilmemiş model 192–194/220 (~%87–88); zayıf dersler: Edebiyat 9, İnkılap 16, Coğrafya 17, Kimya 17 | ≥17/20 hedefini temel model ortalamada zaten tutturuyor → **asıl kapı "temelden kesin iyi"** |
| Eski 100K deneyimi | v1 sınavı düşürdü (Matematik 19 → 14): kısa şablon çözümler yanıtları 4–6 kat kısalttı, sayısal derslerde adım atlandı | Çözümler uzun ve adım adım; "stil uyumu" ön kontrolü ve ders bazında gerileme kapısı eklendi |

Not: Sınav dosyasının yalnızca şemasına ve ilk kaydına biçim kontrolü için bakıldı. Veri üreticileri sınav dosyasını hiçbir zaman okumaz; sızıntı denetimi sınava benzeyen her öğeyi otomatik reddeder.

---

## 2. Mimari kararlar

### 2.1 Base mi, instruct mı? → `Qwen/Qwen3.5-4B` (instruct)
1. **Adil karşılaştırma:** Uygulamadaki "eğitilmemiş" model zaten bu modelin GGUF'udur. Kafa kafaya test ancak aynı başlangıçla anlamlıdır.
2. **Genel yetenekler korunur:** Base modelde sohbet, talimat izleme, güvenlik hizalaması, çok turlu konuşma ve fotoğraflı sohbet yoktur. 120K dar sınav verisi bunları yeniden kuramaz; uygulamanın genel sohbet, Sokratik mod ve çalışma planı gibi işlevleri bozulur.
3. **50K zinciri kesintisiz sürer:** Aynı sohbet şablonu (`qwen`, `enable_thinking=False`) ve aynı 16-bit zincir mantığı.
4. Base ancak milyarlarca token'lık sürekli ön eğitimde anlamlıdır; bu projenin ölçeği bu değil.

### 2.2 Dışa aktarım ve sorunsuz değişim
- `kampusai-v1-16bit/` (bf16 safetensors + tokenizer + sohbet şablonu + işlemci ayarı) → yerelde `egitim\modeller\kampusai-v1-16bit` → `python scripts\tur50k.py --v1-kaydet`.
- `kampusai-qwen4b-Q4_K_M.gguf` → uygulamanın metin modeli (aynı nicemleme, ~2,7 GB).
- **mmproj:** Görme kulesi dondurulduğu için değişmez; Colab'da mevcut `mmproj-F16.gguf` ile 10 görsel soruda çalıştırma testi yapılır.
- **Tek ayar değişikliği:** `tekrar_oynatma_kaynagi` → `veri/v120k/birlesik/egitim.jsonl`. (İsteğe bağlı, kozmetik: `--v1-kaydet`'in yazdığı `yeni_ornek: 100000` bilgisi → 112000.)
- Uygulamaya bağlama (device.js / DeviceAi.java indirme adresi, boyut ve özet değeri) **Uygulama Geliştiricinin** işidir ve ayrı açık istek gerektirir. Yayın yalnızca "Onaylıyorum, yayınla" ile yapılır.

### 2.3 10.000 görsel soru
- **Öneri:** Kodla (matplotlib + Pillow, tamamen çevrimdışı) çizilen gerçek PNG + çizimin kaynağı olan yapılandırılmış JSON (`gorsel_tanim`: koordinatlar, değerler, etiketler). Doğrulayıcı cevabı bu tanımdan yeniden hesaplar; görsel ile cevap aynı veriden doğduğu için birbiriyle çelişemez.
- **Neden SVG / metin temsili değil:** Uygulamada öğrenci fotoğraf gönderir ve model bunu `--mmproj` ile görür. Metin temsili gerçek görme yolunu eğitmez.
- Tablodaki görsel sayıları şablon başına öğe sayısına tam bölünüyor → görsel şablonlar bütünüyle görseldir: **600 görsel şablon** (Mat 135, Edb 28, Fiz 110, Kim 50, Bio 75, İng 45, Coğ 100, İnk 28, Fel 5, Din 4, Çağ 20).
- Türler: fonksiyon grafikleri, geometri şekilleri ("şekil ölçekli değildir"), sütun / çizgi / daire grafikleri, tablo görselleri, x-t ve v-t grafikleri, vektörler, devre şemaları, Punnett karesi, soy ağacı, periyodik tablo kesitleri, varsayımsal verili iklim grafikleri, kronoloji şeritleri, şematik haritalar. Yaklaşık %20'si "fotoğraflanmış soru" görünümünde (kâğıt dokusu, hafif eğiklik ve gölge) — uygulamadaki gerçek kullanımı taklit eder.
- **Haritalar:** Türkiye ana hatları için kamu malı Natural Earth verisi gerekir; Adım 9'da indirme izni istenir. İzin verilmezse şematik haritalar kullanılır.
- **Boyut:** Uzun kenar ≤ 768 px, diyagram PNG'si ~25–60 KB → 10K görsel ≈ 0,4–0,6 GB; ZIP toplamı ≈ 0,6–0,9 GB.
- **VRAM:** Piksel sınırıyla görsel başına en fazla ~400–576 görsel token; görme kulesi dondurulur. bf16 LoRA'da L4 için tahmini tepe 16–20 GB; T4'te 4-bit QLoRA gerekir.

### 2.4 20K bilgi + 100K soru nasıl karışır? → Tek aşama, ders tabakalı serpiştirme
- **Ayrı "Aşama 1: bilgi temellendirme" önerilmez:** (a) Aşama 2, Aşama 1'de öğrenileni kısmen unutturur. (b) Instruct modelde ham metinle tüm token'lara kayıp vermek yanıt biçimini kaydırır ve ezber baskısı yaratır.
- Her bilgi iki biçimde tutulur:
  1. **Ham ve değişmez** kanonik metin (`bilgi_tabani.jsonl`; hiçbir aşamada değiştirilmez).
  2. Eğitim için **tek bir bilgi kartı** sohbet kaydı: ~12 görev çerçevesinden biri (tanımla, açıkla, neden-sonuç, örnekle, karşılaştır, yanlışı düzelt, formülü yorumla, kronolojiye yerleştir, birim çevir, kuralı uygula…) belirlenimli seçilir. Yanıt = kanonik bilgi aynen + 1–3 cümlelik kavramsal açıklama veya örnek.
- Soru kayıtları kullandıkları bilgilere `bilgi_ids` ile bağlanır → her bilgi bir kez doğrudan, birçok kez de sorular içinde **kullanılarak** görülür (tekrarla ezber yerine kullanım yoluyla öğrenme).
- **Örnekleme:** Her 64'lük pencerede ders oranları korunur; bilgiler epoch boyunca düzgün dağılır, başa yığılmaz. Bilgiler örneklerin ~%18'i, token'ların ise yalnızca ~%5'idir → ezber baskısı düşük.
- **Ölçüm:** Eğitime girmeyen 1.100 soruluk **bilgi yoklama** seti (ders başına 100; aynı bilgiyi ters yönden veya yeni bir ifadeyle sorar). Böylece yüzey metni ezberi değil, bilginin öğrenilmesi ölçülür.

---

## 3. Kalite ve ezber karşıtı kurallar

### 3.1 Veri tarafı
- **"Şablon" tanımı:** Benzersiz bir (kazanım, soru kalıbı, içerik kümesi) üçlüsü ve ona ait kök ifadesi. Varyasyonlar içeriği küme içinde değiştirir veya yapıyı dönüştürür. Şablonlar arası kök + şık iskeleti tekrar oranı ≤ %3 (75K setindeki "içeriksiz tek kalıp" hatasına karşı).
- **Şablon gruplu bölme:** %92 eğitim / %4 doğrulama / %4 test, **şablon bazında** (bir `sablon_id`'nin tüm varyasyonları aynı bölmede). Ders × ünite × tür (metin / görsel) tabakalı. ≈ 6.785 / 295 / 295 şablon → 92.000 / 4.000 / 4.000 soru. Bilgilerin tamamı eğitimde (ölçümü yoklama seti yapar). **Eğitime giren toplam: 112.000 kayıt.**
- **Varyasyon kuralı:** Her şablonda en az 3 farklı kök kalıbı (`form`); yalnızca sayısal varyasyon ≤ %60; kalanlar yapısal (bilinmeyen değişir, soru tersine çevrilir, gösterim değişir) ve bağlamsal (farklı senaryo).
- **Önce akıl yürütme:** Yanıt "Çözüm:" ve ara sonuçlu numaralı adımlarla başlar, son satır "Doğru cevap: C) …" olur. Sayısal derslerde en az 4 adım; cevap harfi ilk satırda görünmez; ders bazında asgari uzunluk.
- **Formül kaydı:** Çözümlerde yalnızca `formul_kaydi.json`'daki onaylı formüller kullanılır; kayıtsız formül otomatik ret.
- **Çeldiriciler:** Sayısal derslerde tipik hatalardan (işaret, birim, yarıya bölmeyi unutma), sözel derslerde aynı kategori tablosundan; "tek doğru" kuralı tablodan denetlenir.
- **Cevap harfi dengesi:** Ders başına A–E her biri %20 ± 2.
- **Sistem istemi:** Adım 1'de uygulamanın gerçek sistem istemi `ortak.sistem_istemi()` ile karşılaştırılır; eğitimde birebir aynısı kullanılır (uygulama ve 50K turlarıyla tutarlılık).
- **Bilgi doğruluğu katmanları:**
  1. Hesaplanabilir bilgiler kodla doğrulanır (sympy, kesirler, SI 2019 tanımlı sabitleri).
  2. Tablo bilgileri ikinci ve kör bir kontrol geçişinden geçer (Kalite Kontrol ajanı cevabı görmeden yeniden yazar, uyuşmayan elenir).
  3. Zamanla değişen veya tartışmalı her şey yasaktır (nüfus, rekor, "günümüzde", yorum farkı olan tarih değerlendirmeleri).
  4. Her adımda %2 tabakalı örneklem dosyası isteğe bağlı göz denetimi için hazırlanır.
  - Dürüst not: Hesaplanamayan 20K bilgide %100 otomatik garanti mümkün değildir; bu yüzden şüpheli olan hiçbir bilgi eklenmez.

### 3.2 Doğrulayıcı (`dogrula120k.py`) — her adımda ve sonda tüm veri üzerinde
1. **Şema:** Zorunlu alanlar, türler, sabit değer listeleri, kimlik biçimi ve benzersizliği.
2. **Sayımlar:** Tablo hedefleriyle birebir (ders, şablon, şablon başına öğe, metin / görsel, bilgi) — adım bazında ve kümülatif.
3. **Tekrar:** Birebir (NFC + Türkçe büyük/küçük harf + boşluk/noktalama normalize edilmiş özet) ve yakın tekrar (karakter 5-gram MinHash; ders içinde ≥ 0,85 ret; şablonlar arası iskelet benzerliği ≥ 0,90 ret; bilgiler arasında ≥ 0,80 ret).
4. **Cevap doğrulama:** Sayısal sorular parametrelerden yeniden hesaplanır; tam olarak bir şık doğru, şıklar birbirine denk değil (0,5 ile 1/2 tuzağı); sözel sorular tablodan, görsel sorular `gorsel_tanim`'dan doğrulanır.
5. **Akıl yürütme biçimi:** Son satır deseni, harfin `cevap` ile eşleşmesi, asgari adım ve uzunluk.
6. **Müfredat:** Her `kazanim_kodu` `mufredat_haritasi.json`'da bulunur (70 ünite · 218 kazanım); her kazanım asgari şablon sayısını karşılar; kapsam raporu üretilir.
7. **Türkçe ve kodlama:** Katı UTF-8, NFC, U+FFFD yok, bozuk kodlama desenleri (Ã, Ä±, Å, â€) yok, ASCII'leştirilmiş Türkçe tespiti (ogrenci / cozum / sekil sözlüğü), İngilizce dışı derslerde İngilizce sızıntı (işlev sözcüğü oranı), İngilizce dersinde yönerge ve çözümün Türkçe olması.
8. **Biçim:** LaTeX dengesi ($ çiftleri, süslü parantezler, `\frac` bağımsız değişkenleri), Markdown tablolarında sütun tutarlılığı, yer tutucu yasağı (TODO, XXX, {x}, lorem, "…"), boş şık yasağı.
9. **Görsel:** Dosya var ve açılıyor, boyut sınırı, boş değil (piksel varyansı), tek kez referans verilmiş, özeti manifestte.
10. **Sızıntı:** Doğrulama ve test öğelerinin eğitimle 13-gram örtüşmesi yok ve Jaccard < 0,6; hiçbir kayıt `sinav_220` ile benzer değil.
11. **Token uzunluğu:** Tahmini ≤ 1.900 (gerçek sayım Colab'da).

Çıktı: `rapor/adimNN_dogrulama.json` + `.md`. Tek bir hata adımı başarısız sayar.

### 3.3 Eğitim tarafı
- **Yalnızca yanıt kaybı** (system ve user maskeli); Colab'da 3 örnekte hangi token'ların eğitildiği ekrana yazdırılarak maske doğrulanır.
- **LoRA:** r = 16, α = 32, dropout 0,05, dil katmanlarındaki tüm doğrusal modüller, görme dondurulmuş.
- **Optimizasyon:** lr 1e-4, cosine, warmup %5, weight_decay 0,05, max_grad_norm 1,0, NEFTune α = 5 (bu sürümde desteklenmezse otomatik kapanır ve ekrana yazılır).
- **Epoch:** 1. İkinci epoch yalnızca son 3 değerlendirmede doğrulama kaybı ≥ %1 düşmeye devam ediyorsa ve fark eşiğin altındaysa, en iyi checkpoint'ten yarım lr ile ayrı bir hücreden çalıştırılır.
- `eval_strategy="steps"`, `eval_steps=200`, `save_steps=200`, `load_best_model_at_end=True`, `metric_for_best_model="eval_loss"`, `EarlyStoppingCallback(early_stopping_patience=4, early_stopping_threshold=0.001)`.
- `logging_strategy="steps"`, `logging_steps=25`, `logging_first_step=True`. Her 25 adımda ekrana adım, kayıp, lr, gradyan normu, geçen ve kalan süre yazılır; `loss_history.csv` her satırda Drive'a eklenir.
- **Aşırı öğrenme izleyicisi:** (a) eval − train (üstel ortalama) > 0,25 → UYARI; (b) iki ardışık değerlendirmede eval artarken train düşüyorsa → AŞIRI ÖĞRENME UYARISI; (c) train kaybı < 0,20 → ezber uyarısı. Train ve Eval kayıp grafiği her değerlendirmede canlı güncellenir, PNG olarak Drive'a yazılır.
- **Stil uyumu ön kontrolü:** 200 eğitim sorusunda temel modelin yanıt uzunluğu veri çözümleriyle karşılaştırılır; veri temel modelin 0,6 katından kısaysa uyarı verilir (v1 dersi).
- **Davranış koruma kontrolü:** 30 genel istem (selamlaşma, çalışma planı, Sokratik soru, İngilizce soru) önce ve sonra yan yana; dil, biçim ve uzunluk kurallarıyla denetlenir.
- Daha önce çalıştığı kanıtlanmış hücreler (Qwen3.5 tanıma denetimi, `UnslothVisionDataCollator`, GGUF dönüşümü, kayıp yazıcısı) v4 ve Uzman defterlerinden yeniden kullanılır.

---

## 4. Google Colab'da adım adım eğitim

Akış: **Yerel PC (veri) → Google Drive → başka bilgisayarda Colab (eğitim) → Drive → yerel PC (50K zinciri + uygulama)**

1. Adım 10'un sonunda `Masaüstü\KampusAI-120K-Paketi\` hazırdır: `KampusAI-120K-veri.zip`, `MANIFEST.sha256.json`, `KampusAI_120K_Egitim.ipynb`, `COLAB-BASLATMA-KILAVUZU.md`.
2. Bu dosyalar Drive'da `MyDrive/KampusAI-120K/` klasörüne yüklenir.
3. Colab bilgisayarında defter Drive'dan açılır → Çalışma zamanı türü → **L4** (önerilen, Colab Pro). A100 daha hızlıdır ama saat başına ~2,5 kat işlem birimi harcar. T4 yalnızca yedektir (4-bit QLoRA + fp16, ~3 kat yavaş).
4. "Tümünü çalıştır". Hücreler:
   1. GPU denetimi + Drive bağlama (GPU türüne göre bf16 LoRA veya QLoRA otomatik seçilir).
   2. Kurulum: Unsloth, transformers'ın Qwen3.5'i tanıdığının denetimi, TRL, llama.cpp derlemesi; sürümler kayda geçer.
   3. Paket denetimi: ZIP yerel diske kopyalanır, SHA-256 manifestle karşılaştırılır, açılır; hafif doğrulayıcı sayımları yeniden kontrol eder.
   4. Tek ayar hücresi (tüm hiperparametreler burada).
   5. Model: `unsloth/Qwen3.5-4B` (yedek `Qwen/Qwen3.5-4B`), `enable_thinking=False` sohbet şablonu.
   6. Veri hazırlama: tabakalı serpiştirme, gerçek token sayımı, maske doğrulama, stil uyumu.
   7. **Önce değerlendirme** (eğitilmemiş model): hızlı 20, sınav 220, test dilimi 2.200 (ders başına 200; 4.000'in tamamı isteğe bağlı), bilgi yoklama 1.100, davranış 30. Sonuçlar soru soru Drive'a önbelleklenir; kopma olursa kaldığı yerden sürer.
   8. LoRA kurulumu.
   9. Eğitim: 25 adımda kayıp, CSV, canlı grafik, aşırı öğrenme izleyicisi, erken durdurma; her 200 adımda Drive'a checkpoint; yeniden çalıştırınca son checkpoint'ten otomatik devam (veri sırası tohumla aynı kalır).
   10. Koşullu 2. epoch karar hücresi.
   11. En iyi checkpoint ile **sonra değerlendirme** — aynı setler, aynı çözümleme ayarları (açgözlü kod çözme, aynı sistem istemi, en fazla 1.024 yeni token, aynı cevap ayıklayıcı; ayıklanamayan yanıt iki model için de yanlış sayılır).
   12. Kafa kafaya tablo: genel puan, ders bazında doğruluk, McNemar eşleştirilmiş testi, soru soru doğru/yanlış günlüğü (`karsilastirma.csv`), 17/20 kontrolü.
   13. Birleştirme → `kampusai-v1-16bit` (Drive).
   14. GGUF Q4_K_M dönüşümü + mevcut mmproj ile görsel çalıştırma testi.
   15. **Sevk edilecek dosyalarla** kafa kafaya: temel Q4_K_M (uygulamadaki dosyanın aynısı) ile yeni Q4_K_M, llama.cpp üzerinden sınav 220.
   16. Kapı kararı: `kapi_karari.json` + "UYGULAMAYA KONABİLİR / KONMAMALI" özeti ve sonraki adımlar.
5. **Süre ve maliyet (tahmin):** 112K kayıt × ~650 token ≈ 73M token; etkin batch 32 ile ≈ 3.500 adım. L4: eğitim ~6–9 saat + değerlendirmeler ~2–3 saat. A100: ~2,5–4 saat + ~1–1,5 saat. Defter ilk 50 adımda gerçek hızı ölçüp kalan süreyi yazar. İşlem birimi oranları Colab'a göre değişir; L4 genelde en ekonomik seçenektir.
6. **Bağlantı koparsa:** Defteri yeniden aç → Tümünü çalıştır. Kurulum ve ZIP adımları atlanır, değerlendirmeler önbellekten, eğitim son checkpoint'ten devam eder.

### 4.1 Değiştirme kapısı (hepsi sağlanmalı)

| Kod | Ölçüt |
|---|---|
| K1 | **Hızlı 20** (görülmemiş şablonlardan sabit tohumlu çekiliş: Mat 3, Edb 2, Fiz 2, Kim 2, Bio 2, İng 2, Coğ 2, İnk 2, Fel 1, Din 1, Çağ 1): **≥ 17/20** |
| K2 | **Sınav 220:** yeni model temelden **kesin yüksek** ve ≥ 187/220 (≥ %85) |
| K3 | **2.200 soruluk görülmemiş şablon testi:** yeni > temel, McNemar p < 0,05 (şanslı çekilişe karşı) |
| K4 | **Gerileme yok:** sınav 220'de hiçbir ders 1 sorudan fazla düşmez; test diliminde hiçbir ders 2 puandan fazla düşmez |
| K5 | **GGUF Q4_K_M'de de** yeni > temel (sınav 220) |
| K6 | Seçilen checkpoint'te eval–train farkı eşiğin altında; aşırı öğrenme uyarısı yok |

Sınav 220'deki her dersin 20 soruluk puanı ayrıca 17/20 hedefine göre işaretlenir. Kapı geçilmezse model uygulamaya konmaz; defter ders bazında teşhis ve hedefli düzeltme önerisi üretir.

**Dürüst risk:** Temel model zaten ~%87–88 alıyor; K2 ve K3'ü geçmek garanti değildir. En büyük açık Edebiyat (9/20) ve İnkılap'ta; bu derslerde şablon tasarımı beceri derinliğine odaklanır (sınav sorularına bakılmadan).

### 4.2 Eğitim sonrası (yerel PC)
1. Drive'dan `cikti/kampusai-v1-16bit` ve `cikti/gguf/` indirilir → `egitim\modeller\kampusai-v1-16bit`.
2. `ayarlar.json`'da `tekrar_oynatma_kaynagi` yeni yola çevrilir.
3. `python scripts\tur50k.py --v1-kaydet` → 50K zinciri bu modelden başlar.
4. Uygulama entegrasyonu (ayrı istek, Uygulama Geliştirici) → yerel test → "Onaylıyorum, yayınla".

---

## 5. Klasör yapısı

**Yerel PC**
```
C:\Users\alper\KampusAI-Dev\egitim\
  colab120k\                  üreticiler ve araçlar (ders üreticileri, ortak120k.py, gorsel_cizici.py,
                              dogrula120k.py, bol.py, paketle.py, defter_olustur.py)
  veri\v120k\
    sema\                     kayit_semasi.json, mufredat_haritasi.json, formul_kaydi.json
    tablolar\                 doğrulanmış bilgi tabloları (yazar–eser, antlaşma–tarih, sabitler…)
    adim01\ … adim10\         sorular.jsonl, bilgiler.jsonl
    gorseller\<DERS>\         PNG dosyaları
    birlesik\                 egitim.jsonl, dogrulama.jsonl, test.jsonl, hizli20.jsonl,
                              bilgi_tabani.jsonl, bilgi_yoklama.jsonl, davranis_koruma.jsonl
    rapor\                    adimNN_dogrulama.md/.json, ornekler_adimNN.md, kalite_sizinti_raporu.md
    paket\                    ZIP + manifest + defter + kılavuz
Masaüstü\KampusAI-120K-Paketi\   paketin kopyası (Drive'a bu yüklenir)
```

**Google Drive (Colab bilgisayarı)**
```
MyDrive/KampusAI-120K/
  KampusAI-120K-veri.zip · MANIFEST.sha256.json · KampusAI_120K_Egitim.ipynb
  ckpt/checkpoint-*/          her 200 adımda; son 3 + en iyi
  kayit/                      loss_history.csv · kayip_grafigi.png · egitim_gunlugu.txt
  sonuclar/                   once_*.jsonl · sonra_*.jsonl · karsilastirma.csv/.md · kapi_karari.json
  cikti/                      kampusai-v1-16bit/ · gguf/kampusai-qwen4b-Q4_K_M.gguf
```

**ZIP içeriği:** `veri/` (egitim 112.000, dogrulama 4.000, test 4.000, hizli20, bilgi_tabani 20.000, bilgi_yoklama 1.100, davranis_koruma 30), `sinav/sinav_220.jsonl`, `gorseller/` (10.000 PNG), `sema/`, `dogrula_lite.py`, `rapor/kalite_sizinti_raporu.md`. Bilgi yoklama ve davranış setleri yalnızca değerlendirme içindir ve 120K sayımına dahil değildir.

---

## 6. Kayıt şeması (özet)

Mevcut 100K şemasının genişletilmiş hâli; `messages` biçimi 100K verisi ve `tur50k.py` ile aynıdır (parçalı içerik).

**Soru kaydı**
```json
{"id":"FIZ-0123-07","kayit_turu":"soru","ders":"fizik","sinif":10,"unite":"…","kazanim_kodu":"…","kazanim":"…",
 "sablon_id":"FIZ-0123","varyasyon":7,"form":2,"varyasyon_turu":"yapisal","tur":"gorsel",
 "gorsel":"gorseller/FIZ/FIZ-0123-07.png","gorsel_tanim":{"tip":"v-t","noktalar":[[0,0],[4,12],[8,12]]},
 "zorluk":3,"beceri":"analiz","bilgi_ids":["B-FIZ-0412"],
 "soru_koku":"…","secenekler":["…","…","…","…","…"],"cevap":"C",
 "parametreler":{"v":12,"t":4},"dogrulama":{"yontem":"sympy","durum":"gecti"},"ayrim":"egitim",
 "messages":[{"role":"system","content":[{"type":"text","text":"…"}]},
             {"role":"user","content":[{"type":"image"},{"type":"text","text":"…"}]},
             {"role":"assistant","content":[{"type":"text","text":"Çözüm:\n1. …\nDoğru cevap: C) …"}]}]}
```

**Bilgi kaydı**
```json
{"id":"B-INK-0057","kayit_turu":"bilgi","ders":"inkilap","unite":"…","kazanim_kodu":"…",
 "kategori":"antlasma","anahtar":"Lozan Barış Antlaşması",
 "bilgi":"Lozan Barış Antlaşması 24 Temmuz 1923'te imzalanmıştır.",
 "dogrulama":{"yontem":"tablo+kor_kontrol","durum":"gecti"},"cerceve":"kronolojiye_yerlestir","ayrim":"egitim",
 "messages":[…]}
```

---

## 7. On adımlık yol haritası

**Her adımın ortak akışı**
1. Dersin müfredat haritası (ünite / kazanım), formül ve bilgi tabloları.
2. Özgün şablonlar + varyasyon üreticileri (metin + görsel).
3. Bilgi kayıtları (ham + bilgi kartı).
4. Doğrulayıcı: adım bazında + kümülatif tekrar ve sızıntı denetimi.
5. Kalite Kontrol ajanı: rastgele 200 kayıt + tüm uyarılar (en fazla 2 düzeltme turu).
6. Adım raporu: sayım tablosu, kapsam, tekrar istatistiği, cevap dağılımı, ders başına 5 örnek → kullanıcı onayı.

| Adım | İçerik | Soru | Şablon | Görsel soru | Bilgi | Adıma özel iş |
|---|---|---:|---:|---:|---:|---|
| 1 | **Altyapı** + Matematik I (Ünite 1–4) | 9.000 | 450 | 1.360 | 1.800 | Şema, müfredat haritası (70 ünite / 218 kazanım), formül kaydı, doğrulayıcı, görsel çizici, defter iskeleti, sistem istemi eşitleme |
| 2 | Matematik II (Ünite 5–8) | 9.000 | 450 | 1.340 | 1.800 | İsteğe bağlı **Colab duman testi** paketi (~2K kayıt): ortam, maske ve GGUF hattı erkenden denenir |
| 3 | Fizik (6 ünite · 21 kazanım) | 11.000 | 550 | 2.200 | 2.200 | Devre, vektör ve hareket grafiği çizicileri |
| 4 | Kimya (4 · 19) | 10.000 | 500 | 1.000 | 2.000 | Risk: önceki kimya şablonları güvenlik filtresine takılmıştı → yalnızca müfredat düzeyi (mol, stokiyometri, periyodik özellikler, bağlar, gazlar, çözeltiler, asit-baz, denge); yine takılırsa sizin kimya setiniz aynı doğrulayıcıdan geçirilir |
| 5 | Biyoloji (4 · 25) | 10.000 | 625 | 1.200 | 2.000 | Punnett karesi, soy ağacı, hücre şemaları |
| 6 | Türk Dili ve Edebiyatı I (Ünite 1–4) + Din Kültürü (5 · 15) | 11.000 | 1.100 | 180 | 2.200 | Edebiyat (temel model 9/20) için beceri derinliği: paragraf, anlam, dönem–eser–yazar ilişkisi |
| 7 | Türk Dili ve Edebiyatı II (Ünite 5–7) + Felsefe (4 · 13) | 12.000 | 1.200 | 190 | 2.400 | Edebiyat çapraz tekrar denetimi |
| 8 | İngilizce (16 · 31) | 9.000 | 900 | 450 | 1.800 | Özgün İngilizce parçalar; yönerge ve çözüm Türkçe; dil sızıntı denetiminin İngilizce kipi |
| 9 | Coğrafya (4 · 23) | 8.000 | 500 | 1.600 | 1.600 | Harita verisi için indirme izni (Natural Earth) veya şematik harita |
| 10 | T.C. İnkılap Tarihi (8 · 21) + Çağdaş Türk ve Dünya Tarihi (4 · 6) **+ FİNAL** | 11.000 | 1.100 | 480 | 2.200 | Aşağıdaki final işleri |
| **Toplam** | | **100.000** | **7.375** | **10.000** | **20.000** | |

**Adım 10 final işleri:** Tüm 120K üzerinde tam doğrulama → şablon gruplu %92 / 4 / 4 bölme → hızlı 20, bilgi yoklama 1.100 ve davranış 30 setleri → sızıntı denetimi (sınav 220 dahil) → `kalite_sizinti_raporu.md` → `MANIFEST.sha256.json` → `KampusAI-120K-veri.zip` → çalıştırılmaya hazır `KampusAI_120K_Egitim.ipynb` → `COLAB-BASLATMA-KILAVUZU.md` → Masaüstü kopyası. Bu adım bittiğinde paket Drive'a yüklenip eğitim hemen başlatılabilir.

---

## 8. Onaydan önce netleşmesi gerekenler (varsayılanlar parantez içinde)
1. **4 uzmanlı LoRA planı:** Bu 120K tek model planı onu askıya alır mı? (Varsayılan: evet; uzman paketleri silinmez, ileride karşılaştırma için durur.)
2. **Bölme oranı:** (Varsayılan: %92 / 4 / 4 → eğitimde 92K soru + 20K bilgi.)
3. **Adım arası onay:** (Varsayılan: her adım sonunda rapor + onay beklenir; "otomatik devam" denirse adımlar peş peşe yürür.)
4. **Maarif eşlemesi:** Önceki şartınız olan tema / öğrenme çıktısı etiketleri ve her derste ≥ %30 beceri temelli soru payı (Varsayılan: uygulanır.)
5. **Harita verisi:** (Varsayılan: Adım 9'da Natural Earth indirme izni istenir; izin yoksa şematik.)

---

## 9. Uygulama notları (Adım 1 sırasında verilen kararlar — 18.12.2026)

Kullanıcı: "Yeni Maarif modeline uygun olsun … her şeyi sana bırakıyorum." Bu doğrultuda:

1. **Maarif uyumu:** Ünite adları Maarif matematik temalarıdır; öğrenme çıktıları veri setinin iç kodlarıdır (`MAT-M01…M30`). Resmî MEB kodu yalnızca doğrulanabilen MAT.9.1.x için `resmi_kod` alanında. Maarif temasına eşlenen ama ayrıntısı 2027 YKS (eski program) kapsamında kalan konular `program: "maarif_gecis"` ile işaretlenir.
2. **Yanıt biçimi:** Son iki satır uygulamanın sistem istemindeki kurala uyar: `Sonuç: …` ve `Doğru cevap: X`.
3. **Öz-damıtma (yeni, v1 dersinin doğrudan çözümü):** Üretici çözümleri ortalama yalnızca 2 adım / 15 sözcüktü. Uygulamadaki modelin aynısı olan yerel `qwen3.5:4b` (Ollama, ücretsiz, 9B kullanılmaz) her soruyu uygulamanın istemiyle çözer. Modelin vardığı şık ve "Sonuç" değeri üreticinin hesabıyla aynıysa modelin kendi uzun çözümü eğitim hedefi olur. Aksi hâlde üreticinin doğrulanmış çözümü kalır. Görsel sorular da modele görseliyle verilir.
4. **Kalıp "Kontrol" cümlesi kaldırıldı:** Kalite kontrolü, bunun sahte doğrulama alışkanlığı öğreteceğini belirtti. "Kullanılacak bilgi" satırı yalnızca çözümle güçlü eşleşmede yazılır.
5. **Yakın tekrar tanımı:** Matematik içeriği ve sayılar aynı olup metin benzerliği ≥ 0,85 (bilgilerde ≥ 0,80) ise tekrar sayılır. Farklı sayılarla kurulmuş benzer cümleler tekrar sayılmaz. Farklı şablonların aynı kök iskeletini paylaşması ayrıca denetlenir ve paylaşan formlar elenir.
6. **Sızıntı:** Doğrulayıcı, kapalı sınava benzeyen kayıtların yalnızca özet anahtarını ve form adını üreticiye bildirir; üretici sınav içeriğini hiç görmez.
7. **Sayı ekleri:** Sayıdan sonraki kesme işaretli ekler okunuşa göre otomatik düzeltilir ve denetlenir ("9'dur", "5'i", "30°'lik").
8. **Görseller:** Şekiller PNG, fotoğraflanmış soru sayfaları JPG olarak üretilir (uzun kenar ≤ 768 px). Her görsel sorunun çizim verisi `gorsel_tanim` alanında JSON olarak saklanır.
9. **Bölme:** Şablon gruplu %92 / 4 / 4 bölme Adım 10'da bütün veri üzerinde yapılır; o zamana kadar `ayrim: "atanmadi"`.
