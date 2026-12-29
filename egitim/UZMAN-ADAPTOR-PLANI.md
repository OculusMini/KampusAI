# KampüsAI: Ders uzmanı model (LoRA adaptörü) planı

**Fikir (kullanıcı):** Her ders için ayrı eğitilmiş bir uzman model olsun. Uygulamadaki ana model, soru hangi dersse o dersin uzmanını çağırsın.

**Karar özeti:** Fikir uygulanabilir. 11 ayrı tam model yerine **tek temel model (Qwen3.5-4B) + ders grubu başına küçük LoRA adaptörleri** kullanılır. Uygulamanın hem masaüstünde hem Android'de kullandığı `llama-server` aynı anda birden fazla adaptör yükleyebiliyor ve **istek başına** hangisinin kullanılacağını seçebiliyor. Temel model bir kez yüklenir; adaptör değiştirmek pratikte anlıktır.

---

## 1. Neden işe yarar? (100K sonucundan kanıt)

100K eğitiminde dersler birbirini bozdu:
- Sözel derslerde kısa ve bilgi odaklı çözümler kazanç sağladı: İnkılap +2, Edebiyat +3.
- Aynı kısa üslup sayısal derslerde adım atlamaya yol açtı: Matematik −5, Fizik −2.

Ders başına "en iyisini" seçebilseydik:

| Ders | Temel | v1 (100K) | En iyi | Kaynak |
|---|---:|---:|---:|---|
| Matematik | 19 | 14 | **19** | temel |
| Fizik | 19 | 17 | **19** | temel |
| Kimya | 18 | 19 | **19** | v1 |
| Biyoloji | 20 | 19 | **20** | temel |
| Edebiyat | 9 | 12 | **12** | v1 |
| İngilizce | 19 | 20 | **20** | v1 |
| Coğrafya | 17 | 16 | **17** | temel |
| İnkılap | 16 | 18 | **18** | v1 |
| Felsefe | 20 | 18 | **20** | temel |
| Din | 18 | 19 | **19** | v1 |
| Çağdaş Tarih | 19 | 20 | **20** | v1 |
| **Toplam** | **194** | **192** | **203** | |

> Uyarı: Bu seçim aynı 220 soru üzerinden yapıldığı için iyimser bir tahmindir. Doğrulama, 100K'nın hiç eğitilmemiş **test bölümünde** (1.839 soru) yapılmalıdır (Faz 0).

**Temel kazanç:** Uzman sisteminde her ders, kendi adaptörü temelden iyiyse onu, değilse temel modeli kullanır. Bu yüzden **hiçbir ders temel modelin altına düşmez.**

## 2. Mimari

```
Öğrenci sorusu (metin / fotoğraf)
   │
   ├─ Fotoğrafsa: temel model + mmproj soruyu okur (uygulamada var olan "FOTOĞRAFTAN OKUNAN" akışı)
   ▼
YÖNLENDİRİCİ: ders/grup tespiti
   1) Uygulamada ders seçiliyse doğrudan onu kullan
   2) Kural tabanlı hızlı tespit (anahtar sözcük, LaTeX/sayı yoğunluğu, İngilizce metin oranı)
   3) Emin değilse: temel modele adaptörsüz kısa soru: "Bu soru hangi ders? Tek kelime." (~0,2 sn)
   4) Hâlâ belirsizse ya da soru sohbet/genel ise → adaptörsüz temel model
   ▼
llama-server isteği: "lora": [{"id": <grup>, "scale": 1.0}]  (diğer adaptörler 0)
   ▼
Uzman yanıtı (aynı sistem istemi, aynı "Sonuç / Doğru cevap" biçimi)
```

**Ders grupları (önerilen 5 adaptör + adaptörsüz genel mod):**

| Adaptör | Dersler | Çözüm üslubu | 100K'daki veri |
|---|---|---|---|
| `mat` | Matematik | **Uzun, adım adım** (temel modelin damıtılmış çözümleri) | 18K |
| `fen` | Fizik, Kimya, Biyoloji | Hesaplı sorularda uzun, bilgi sorularında kısa | 31K |
| `edb` | Türk Dili ve Edebiyatı | Kısa ve bilgi odaklı + paragraf/şiir çözümleme | 14K (+ yeni veri) |
| `sos` | İnkılap, Çağdaş Tarih, Coğrafya, Felsefe, Din | Kısa ve bilgi odaklı; coğrafya hesaplarında adım adım | 28K |
| `ing` | İngilizce | Kısa | 9K |
| (yok) | Sohbet, rehberlik, karma sorular | Temel model | — |

Neden 11 değil de 5 adaptör?
- Her adaptöre daha çok veri düşer.
- Benzer dersler birbirini destekler.
- Dosya sayısı ve bakım yükü azalır: 5 × ~130 MB ≈ 650 MB.
- Bir grupta dersler çatışırsa o grup sonradan bölünebilir. Örneğin felsefe sosyaldan ayrılabilir.

## 3. Eğitim kuralları (100K'dan çıkan dersler)

1. **Her adaptör temel modelden eğitilir**, v1'in üstüne değil.
2. **Sayısal çözümler damıtılır:**
   - Temel model her sayısal eğitim sorusunu kendi uzun üslubuyla çözer.
   - **Yalnızca cevap anahtarıyla eşleşen** çözümler eğitime alınır (reddetmeli örnekleme).
   - Eşleşmeyen sorularda şablon çözümü genişletilir. Örneğin ara işlemler tek tek yazılır.
3. **Koruma payı:** Her adaptörün verisine diğer gruplardan %10 soru ve %5 genel sohbet örneği eklenir. Yönlendirici hata yapsa da adaptör saçmalamaz; normal sohbete de "Doğru cevap: X" biçiminde yanıt vermez.
4. **Daha az ezber:**
   - Öğrenme hızı 5e-5, en fazla 1 tur.
   - Doğrulama kaybı 2 ölçüm üst üste yükselirse erken durdurulur.
   - En iyi doğrulama kaydı saklanır: `load_best_model_at_end`.
5. **Kabul kuralı:** Bir adaptör, kendi derslerinde 220 soruluk sınavda ve 100K test bölümünde temel modelin altına düşmüyorsa kabul edilir. Düşen ders için yönlendirici temel modeli kullanır.

## 4. Fazlar

| Faz | İş | Süre (tahmini) | Çıktı |
|---|---|---|---|
| **0. Hızlı kanıt** | Var olan iki modelle (temel + v1 adaptörü) "ders başına en iyisi" yönlendirmesini 100K test bölümünde (1.839 soru) ölç | Colab'da ~1 saat | Uzman fikrinin gerçek kazancı; 203/220 doğrulanıyor mu? |
| **1. Yönlendirici** | Kural tabanlı ve temel model tabanlı ders tespiti; 220 sınav + 1.839 test sorusunda doğruluk ölçümü (hedef ≥ %98) | ~yarım gün (yerel) | `yonlendirici.py` + doğruluk raporu |
| **2. Damıtma** | Sayısal sorular için temel modelle uzun çözüm üretimi ve cevap anahtarı süzgeci | Colab L4'te ~2–3 saat | `damitilmis-sayisal.jsonl` |
| **3. Adaptör eğitimi** | 5 adaptör sırayla; her biri kendi kaydına, kesintiden devam edebilir | Toplam ~12–14 saat (her biri 1,5–4 saat) | `lora-mat`, `lora-fen`, `lora-edb`, `lora-sos`, `lora-ing` |
| **4. Değerlendirme** | Yönlendirici + adaptörlerle 220 sınav ve test bölümü; ders başına kabul/ret | ~1 saat | Karşılaştırma tablosu (temel / v1 / uzman) |
| **5. GGUF ve paket** | Adaptörler `convert_lora_to_gguf.py` ile GGUF'a çevrilir; mmproj temel modelinki (görüntü katmanları dondurulduğu için değişmez) | ~30 dk | 5 × `kampusai-<grup>-lora.gguf` + manifest |
| **6. Uygulama entegrasyonu** | Masaüstü (`desktop/device.js`) ve Android (`DeviceAi.java`): `llama-server --lora … --lora-init-without-apply`; istek başına `lora` alanı; yönlendirici JS katmanı | Geliştirici işi, ayrıca onay gerekir | Yerel test sürümü |
| **7. 50K döngüsü** | Onaylı öğrenci katkıları derse göre gruplanır; yalnızca 50K eşiğini geçen grubun adaptörü yeniden eğitilir | `tur50k.py` uyarlaması | Grup bazlı sürüm zinciri |

## 5. Riskler ve önlemler

| Risk | Önlem |
|---|---|
| Yönlendirici yanlış ders seçer | Ders seçimi varsa onu kullan; belirsizse temel model; adaptörlerde %10 koruma payı |
| Karma soru (ör. fizikte türev) | Ağırlıklı dersin adaptörü; gerekirse iki adaptör 0,5'er ağırlıkla (`scale`) birlikte |
| Uygulamadaki llama-server sürümü istek başına LoRA'yı desteklemiyor olabilir | Faz 6'nın ilk adımı: masaüstü ve Android derlemelerindeki llama.cpp sürümünü kontrol et, gerekirse güncelle (`tools/llama-android.sh`, `build.yml`) |
| Ollama ile çalışan kullanıcılar | Ollama istek başına adaptör değiştiremez; bu yolda temel model (veya tek birleşik model) kullanılmaya devam edilir |
| Telefon belleği | Adaptörler küçük (~130 MB); temel model tek kopya; ek bellek ~0,5–0,7 GB |
| Bakım yükü (5 adaptör) | Sürüm zinciri grup bazlı; manifestte her adaptörün sürümü ve SHA-256 değeri |

## 6. Kullanıcı onayı gerekenler

- Faz 0'ın Colab'da çalıştırılması (defteri ben hazırlarım; kullanıcı **Tümünü çalıştır** der).
- Faz 6, KampüsAI uygulama kodunda değişiklik demek. Ofis kuralı gereği ancak kullanıcı açıkça istediğinde yapılır.
- Yayın yalnızca "Onaylıyorum, yayınla" ile yapılır.
- Edebiyat (12/20) için uzman adaptör tek başına yetmez; **içeriği dolu yeni veri** gerekir (75K setinin kılavuza göre yeniden üretilmiş hali).
