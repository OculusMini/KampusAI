# KampüsAI uzman sistemi: 5 adımlık iş planı

**Hedef:** Qwen3.5-4B temel modeli üzerine birbirinden bağımsız **4 uzman** (LoRA adaptörü) eğitmek ve uygulamada soruyu doğru uzmana gönderen bir yönlendirici kurmak. 5. adımın sonunda bütün uzmanlar eğitilmiş ve uygulamada (masaüstü + Android) yerel olarak çalışır durumda olacak.

- 100K v1 modelinden bağımsız: her uzman doğrudan temel modelden eğitilir.
- İngilizce için uzman yok. İngilizce soruları temel model yanıtlar (eğitim öncesi sınavda 19/20).
- Sohbet, rehberlik ve karma sorular da temel modele gider.

## Uzmanlar ve veri hedefi

| Uzman | Dersler | 100K'da var | Hedef | Yeni gereken | Görsel oranı |
|---|---|---:|---:|---:|---|
| **mat** | Matematik | 18.000 | **40.000** | ~22.000 | %25 |
| **fen** | Fizik, Kimya, Biyoloji | 31.000 | **45.000** | ~14.000 | %25 |
| **edb** | Türk Dili ve Edebiyatı | 14.000 | **40.000** | ~26.000 | %10 |
| **sos** | İnkılap, Çağdaş Tarih, Coğrafya, Felsefe, Din | 28.000 | **45.000** | ~17.000 | %15 |
| **Toplam** | | 91.000 | **170.000** | **~79.000** | |

## Adım 1: Veri setleri (4 ayrı set)

**İş:**
- 100K setini 4 gruba ayır.
- Her grubu hedefe tamamlayacak **yeni ve benzersiz** sorular üret:
  - matematik, fizik, biyoloji, edebiyat ve sosyal derslerde şablon üreteçlerini genişlet;
  - edebiyatta paragraf, şiir çözümleme ve yeni eser–yazar–dönem tabloları;
  - görselli sorular (grafik, tablo, harita, fotoğraf sayfası).
- **Kimya ek verisini kullanıcı tarafı üretir** (önceki güvenlik kısıtı nedeniyle). Kılavuz ve `veri_dogrula.py` hazır.

**Kurallar:**
- `veri_dogrula.py` ile 0 hata (tek kalıp en fazla %3, içeriksiz kök yok, gerçekçi sayılar).
- Sınav sızıntısı 0.
- Doğru şıklar %20 ± 1.
- Ayrım şablon düzeyinde yapılır.

**Bitti sayılması için:** `uzman-veri/{mat,fen,edb,sos}/` içinde her grubun eğitim, doğrulama ve test dosyaları, görselleri ve manifesti; denetim raporu 0 hata.

## Adım 2: Damıtma ve yönlendirici

**Damıtma (Colab, ~3–4 saat).** Sayısal sorularda (matematik, fizik, kimya hesapları, coğrafya hesapları) kısa şablon çözümlerin yerine temel modelin kendi uzun, adım adım çözümleri konur.
- **Yalnızca cevap anahtarıyla eşleşen** çözümler alınır.
- Eşleşmeyen sorularda şablon çözüm genişletilir: ara işlemler tek tek yazılır.
- Amaç: 100K'daki "kısa cevap → matematik 19'dan 14'e düştü" sorununun tekrarlanmaması.

**Yönlendirici (yerel).** Soruyu mat / fen / edb / sos / genel olarak ayırır:
1. Uygulamada ders seçiliyse onu kullanır.
2. Kural tabanlı tespit yapar: anahtar sözcükler, LaTeX ve sayı yoğunluğu, İngilizce metin oranı.
3. Emin değilse temel modele tek kelimelik bir soru sorar ("Bu soru hangi ders?").
4. Yine belirsizse genel moda (temel model) gönderir.

**Bitti sayılması için:**
- Damıtılmış veri hazır.
- Yönlendirici 220 sınav sorusunda ve 4 grubun test bölümlerinde **%98 ve üzeri** doğru ders buluyor.

## Adım 3: Eğitim (Colab, her uzman ayrı oturum)

**Tek defter, başta bir seçim:** `UZMAN = "mat"` (sonra fen, edb, sos). Her uzman kendi Drive klasörüne kaydeder ve kesintiden devam edebilir.

**Ayarlar (100K'dan çıkan dersler):**
- Öğrenme hızı 5e-5, en fazla 1 tur.
- Her 300 adımda kayıt alınır; doğrulama kaybı iki ölçüm üst üste yükselirse eğitim durur.
- En iyi kayıt otomatik seçilir.
- Koruma payı: her uzmanın verisine %10 diğer gruplardan soru, %5 genel sohbet örneği eklenir.

**Süre (L4, tahmini):**

| Uzman | Süre |
|---|---|
| mat | ~8 saat |
| fen | ~9 saat |
| edb | ~6 saat |
| sos | ~7 saat |

A100'de yaklaşık 2,5 kat daha hızlı.

**Her uzmandan sonra:** Kendi derslerinde 220 soruluk sınav, temel modelle karşılaştırma.

**Bitti sayılması için:** 4 uzman eğitilmiş ve her biri kendi derslerinde **temel modelin altına düşmüyor**. Düşen ders olursa yönlendirici o dersi temel modele gönderir.

## Adım 4: Paketleme ve bilgisayarda deneme

**İş:**
- 4 adaptörü `convert_lora_to_gguf.py` ile GGUF'a çevir (her biri ~130 MB). Temel model GGUF'u ve mmproj aynen kullanılır.
- Bilgisayarda `llama-server --lora mat.gguf --lora fen.gguf --lora edb.gguf --lora sos.gguf --lora-init-without-apply` ile başlat.
- Yönlendirici + istek başına `lora` seçimiyle **tam sistem sınavı** yap: 220 soru ve test bölümleri.
- Masaüstü ve Android'deki llama-server sürümünün istek başına LoRA seçimini desteklediğini doğrula; gerekirse llama.cpp sürümünü güncelle.

**Bitti sayılması için:** Tam sistem sınav tablosu (temel / v1 / uzman sistemi) ve manifest (sürüm, SHA-256).

## Adım 5: Uygulama entegrasyonu (yerel; yayın ayrıca onay ister)

**İş:**
- **Masaüstü (`desktop/device.js`):** Adaptörlerin indirilmesi ve doğrulanması, llama-server'ın `--lora` ile başlatılması.
- **Android (`mobile/native/DeviceAi.java`):** Aynısı.
- **JS katmanı (`js/ai/`):** Yönlendiricinin eklenmesi ve her isteğe `lora` alanının konması. Ollama yolunda temel model kullanılmaya devam eder.
- **Test:** Uygulamanın mevcut kontrol betikleri + uzman testi (her dersten örnek soru doğru uzmana gidiyor mu, sohbet bozulmuyor mu).

**Bitti sayılması için:** Uygulama masaüstünde ve Android'de yerel olarak uzman sistemiyle çalışıyor. **Yayın yalnızca "Onaylıyorum, yayınla" ile yapılır.**

## Takvim (kaba)

| Adım | Süre |
|---|---|
| 1 | 2–4 gün (kimya ek verisinin gelmesine bağlı) |
| 2 | 1 gün |
| 3 | 4 Colab oturumu (~30 saat GPU) |
| 4 | Yarım gün |
| 5 | 1–2 gün |
