# Aktarım, kalıcılık kontrolü ve güncellemeler

Öğrenme atölyesi ekranı kaldırıldı; `#/ogrenme-atolyesi` adresi Deney Laboratuvarı'na yönlenir. Cihazdaki eski atölye kayıtlarına dokunulmaz. Yanlıştan Deneye akışındaki aktarım sorusu ve bir haftalık kontrol aynen sürer.

## Gerçek aktarım ve bir haftalık kontrol

Yanlış defteri → Yanlıştan Deneye → deney günlüğü → ilk soruyu yeniden çöz → aynı kavramı farklı bağlamda kullan. Yanlış defterinde desteklenen deneyler: sabit hızlı karşılaşma, Newton, doğrusal fonksiyon, derişim ve enerji. Sıvı basıncı, katı basıncı sorusuyla; doğrusal olmayan fonksiyonlar doğrusal soru ile eşleştirilmez. İlk aktarım cevabından yedi gün sonra farklı bir soru açılır. Tekrar yapmak tarihi ileri itmez. Süresi gelen ve kaçırılmış kontroller Bugün ekranında görünür; uygulama kapalıyken bildirim gönderilmez. İlk soru, aktarım ve kalıcılık ayrı tutulur; tek soru kalıcılığı bilimsel olarak kanıtlamaz.

## Beklemeyi azaltan test

Normal konu testi ilk üç tam soru nesnesi (soru, farklı şıklar, geçerli anahtar, açıklama) şema kontrolünden geçtiğinde cevaplanabilir. Kalanlar aynı AI oturumuyla arka planda gelir. Soru sırası ve verilmiş cevaplar değişmez. Öğrenci üretimi durdurup mevcut sorularla kısa testi tamamlayabilir. Geçerli soru yoksa ders örneklerine dönüş gösterilir. Şema doğrulaması, modelin bilimsel doğruluğunu garanti etmez. Araştırma modunun sabit ve dengeli bankası değiştirilmez.

## Güncelleme

Ayarlar → Güncellemeler. Kontrol ve indirme kullanıcı tarafından başlatılır. Windows NSIS ve Linux AppImage için electron-updater, GitHub sürümleri ve checksum doğrulaması kullanılır; sistemin mevcut imza kontrolü kapatılmaz. İndirme sonrası “Kaydettim, kapat ve güncelle” kurulumu başlatır; otomatik kapanış kurulumu kapalıdır. Ağ hatası tekrar denenebilir, resmî indirme bağlantısı her zaman görünür. Microsoft Store, DEB, Android ve web için platforma uygun resmî paket/sayfa bağlantısı gösterilir. Android kurulum izni/kurucusu sistem tarafından yönetilir.

1.71 ve eski Windows sürümlerinde güncelleme köprüsü bulunmadığından 1.72 ilk kez GitHub kurucusuyla kurulmalıdır. Sonraki uygun sürümler uygulama içinden indirilebilir. Gerçek eski→yeni kurulum geçişi, bir sonraki sürüm yayımlandığında ayrıca doğrulanmalıdır; bu sürümde kontrol/indirme/kurulum durumları hata senaryolarıyla test edilir, paketlerin açılışı CI’da sınanır.

## Doğrulama

`npm test`, `npm run lint`, TypeScript kontrolleri; model sonuçları, değişken doğrulaması, geçersiz sayılar, 7 günlük tarih sınırı, çift planlama, erken/tekrarlı cevap engeli ve güncelleme durum makinesi. `learning-studio-ui-check`, `progressive-ui-check`, `updates-ui-check`; Chromium, Firefox ve WebKit tam regresyonları. AI ve güncelleme ağı arayüz testlerinde kontrollü test verisiyle çalışır; fiziksel iOS/Android cihaz sertifikasyonu değildir.
