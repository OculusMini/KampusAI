# İleri Düzey Bilim ve Sensör Laboratuvarı

> **1.99.5:** Cihazla Ölçüm (sensör, telefon fiziği, sismograf) ve Keşif (gökyüzü, titreşimli grafik) bölümleri uygulamadan kaldırıldı. Aşağıdaki ilgili anlatımlar eski sürümler içindir.

Menüden **Deney Laboratuvarı** ekranını aç. Eski deney ve ölçüm adresleri ilgili ekrana yönlenir. Favoriler ve kayıtlı ölçümler korunur.

## Bölümler ve kullanım

1. **Sanal Deneyler** bölümünde deney kataloğunu ders ve sınıfa göre filtrele, hesaplamalı modelleri incele veya kendi deneyini tasarla. Katalogdaki uygun deneylerde 2B, 3B ve hologram görünümleri arasından seçim yapabilirsin.
2. **Cihazla Ölçüm** bölümünde sensör, fizik ölçümleri veya sismografı aç. Desteklenen aracın veri kaynağını seç, ölçümü başlat ve sonuçları CSV veya JSON olarak indir.
3. **Keşif** bölümünde gökyüzünü, titreşimli fonksiyon grafiklerini veya 3B öğrenme modellerini aç.

**Hesaplamalı modeller** ekranında parametreyi değiştir ve **Modeli hesapla** düğmesine bas. Sonuçta formülü, varsayımları ve grafiği inceleyebilir, veriyi CSV veya JSON olarak indirebilir ya da Dokümanlar’da rapora ekleyebilirsin.

| Yeni deney | Hesap ve sınır |
| --- | --- |
| RC şarjı | V=V₀(1−e^(−t/RC)); kΩ→Ω ve µF→F dönüşümü, 0–5RC. İdeal boş kondansatör. |
| Newton soğuması | T=Tₐ+(T₀−Tₐ)e^(−kt), 0–5/k. Sabit ortam ve k; telefon termometresi kullanılmaz. |
| Yarı ömür | N/N₀=2^(−t/t½), beş yarı ömür. Büyük topluluğun beklenen oranı; tek atom rastlantısı değil. |
| Malus yasası | I/I₀=cos²θ, 0–180°. İdeal analizör ve doğrusal polarize giriş; lux ölçümü değil. |

Yeni modeller mevcut 82 deneyin yerine geçmez; aynı modül altında dört ek çalışma sunar.
Hesaplar yerelde, çevrimdışı ve AI servisi olmadan çalışır.

## Kayıt ve platform davranışı

- Bölüm değişimi aktif mikrofon/sensör kaydını kapatır. Arka plana alınan sensör kaydı durur;
  geri dönünce kullanıcı yeniden başlatır. İzin sonradan verilse bile ayrılmış ekran cihazı bırakır.
- Canlı ham kayıtlar bu ekrandan çıkmadan indirilmelidir; yeni ham kayıt arşivi oluşturulmaz.
  Önceden kaydedilen rehberli ölçüm özetlerinin mevcut `meta` kayıtları korunur.
- Web/PWA için HTTPS veya localhost ve izin gerekir. Electron/Capacitor'da işletim sistemi
  izni, cihaz ve WebView desteği belirleyicidir. İzin verilmesi donanım bulunduğunu kanıtlamaz.
- Işık/manyetometre her cihazda sunulmaz. Desteklenmeyen kanal otomatik olarak sahte
  ölçüme çevrilmez; kullanıcı ayrı simülasyon kaynağını seçer.
- Ses seviyesi kalibre edilmemiş **dBFS**'dir, **dB SPL** değildir. Rehberli kamera parlaklığı
  lux olarak sunulmaz. Sismograf **deprem erken uyarısı, büyüklük veya risk tespiti yapmaz**.

## Mimari ve doğrulama

`science-lab.js` tek rota, sekme kabuğu ve eski tercihler göçünü yönetir. Deney, sensör,
fizik ve titreşim motorları ayrı modüller olarak kalır; tek UI'dan çağrılır ve temizlikleri
router'a geri iletilir. `science-lab-model.js` DOM'dan bağımsız dört deterministik modeldir.
Dokümanlar raporu mevcut `discovery:labData` şemasını kullanır; normal test, öğrenci
puanı veya araştırma A/B kayıtlarına yazmaz.

- `npm run test:science-lab`: birim dönüşümü, başlangıç/son değerler, sınır/aralık denetimi,
  kaynak etiketi, eski rota ve favori göçü.
- `npm run test:science-lab-ui`: 60 açık/koyu mobil/tablet/masaüstü düzeni; modellerin
  dışa aktarımı, rapor geçişi, eski bağlantılar, hatalı girdi ve geç izin temizliği.
- Sensör testleri kontrollü tarayıcı olaylarıdır; fiziksel cihaz kalibrasyonu veya gerçek
  Android/iOS donanım testinin yapıldığı iddia edilmez. Native paket yayınından önce
  hedef cihazda mikrofon, hareket, arka plan ve izin reddi kontrolleri ayrıca uygulanır.
