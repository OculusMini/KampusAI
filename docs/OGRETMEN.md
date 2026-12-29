# Öğretmen ve QR aktarımı

[Ana sayfa](../README.md) · [Araştırma modu](ARASTIRMA.md)

## Bağlantıyla katılınan sınıflar

Çevrim içi kullanımda **Sınıflarım → Sınıf oluştur** öğretmen görünümünde açılır. Öğrenciler paylaştığınız davet bağlantısına dokunup ad ve okul numarasıyla katılır. **Ödevlerim** bu cihazdan katıldıkları sınıfları birleştirir. Sınıf adından öğrenci sayısına, ödevlere ve ayrılma düğmesine ulaşılır.

Öğretmen sınıftaki **Sınıfa ödev ver** düğmesiyle soruları hazırlar, ortak teslim süresini veya tarih ve saati seçer. Ödev, yayımlandığı andaki öğrencilere atanır. Sunucuya süresinde ulaşan ilk teslim geçerlidir. Cihazda saklanan taslak bağlantı geri gelince öğrenci tarafından gönderilebilir. Süresi dolan ödevin raporu öğretmenin Sınıflarım ekranındadır. Süre içinde ayrılan ve henüz teslim etmemiş öğrenciler raporda ayrı gösterilir.

Sınıf yönetim erişimi öğretmenin sınıfı oluşturduğu cihazda saklanır. Davetleri kapatabilir veya yenileyebilir. Cihaz değiştiren öğrenciye sınıf listesinden 15 dakikalık tek kullanımlık geri alma bağlantısı verilir. Öğretmen bunu ilgili öğrenciyle özel olarak paylaşır. Öğrenci numaraları, cevaplar ve teslim durumları sınıf hizmetine kaydedilir. Öğrenci kendi sonucunu, öğretmen kendi sınıfının listesini görür.

Ödev kapandıktan sonra **Soru analizi**, teslim edilen yanıtlardaki doğru, yanlış ve boş sayılarını ve seçenek dağılımını gösterir. **Takip ödevi hazırla** üzerinden bir kazanım için iki yeni soru yazılabilir veya yapay zekâdan düzenlenebilir taslak istenebilir. Taslak isteği öğrenme hedefini, soru örneklerini ve toplam yanıt sayılarını seçili yapay zekâya gönderir. Yapay zekâ yorumu olası bir açıklamadır. Öğretmen soruları ve cevap anahtarını kontrol edip onayladığında takip ödevi, kaynak ödevi teslim etmiş ve ilgili kazanımda en az bir soruyu yanlış ya da boş bırakmış aktif öğrencilere atanır. Takip ödevi kapandığında kaynak rapor, iki ödevi de teslim eden öğrencilerin ilgili kazanımdaki doğru yanıt sayılarını karşılaştırır.

## Çevrimdışı ödevi QR ile dağıtma

1. **Tüm araçlar → Sınıf Modu → Yeni ödev** ekranını aç.
2. Kazanımları ve soruları seç; cevap anahtarını kontrol et.
3. Ödevi QR ile paylaş. Büyük ödevler birden fazla QR karesine bölünür.
4. Öğrenci **Sınıf Modu** üzerinden QR'ı alır ve testi çözer.
5. Öğrencinin sonuç QR'ını öğretmen cihazına aktar. Sonuçlar ödev listesinde görünür; CSV dışa aktarılabilir.

Kamera yerine kod yapıştırma yolu da kullanılabilir. Ödev ve sonuç paylaşımı internet gerektirmez; yeni soruları AI ile üretmek seçili modelin çalışmasını gerektirir.

## Gerekçe değerlendirmesi

1. Öğrenci test sonucundaki **Gerekçelerimi öğretmene gönder** düğmesini kullanır.
2. Öğretmen **Öğretmen gerekçe değerlendirmesi** ekranından QR, kod veya dosyayı alır.
3. Kavramsal doğruluk, cevapla mantıksal bağlantı ve açıklık/yeterlilik ölçütlerini ayrı ayrı **0–2** puanlar.
4. Geri bildirimi QR/kod/dosya ile öğrenciye gönderir. Öğrenci aynı ekrandan içeri alır.
5. **Kaydet** öncesinde her gerekli ölçütü doldur. Aynı öğrenciye yeni değerlendirme kaydedilirse sürüm numarası artar; eski/çelişkili geri bildirim kabul edilmez.

Bu ekranların üstündeki **Adım adım kullanım** alanında aynı akış uygulama içinde de açıklanır. Çok parçalı QR aktarımında bütün kareleri tamamla. Araştırma ve öğretmen paketleri JSON dosyasıyla veya manuel kodla alınabilir; çevrimdışı Sınıf Modu'nda kamera yerine **Kamera yok / açılmıyor: kodu yapıştır** kullanılır. Sınıf tablosunun dışa aktarımı CSV'dir.

Geçersiz kayıt uyarısı görürsen kayıtlar otomatik silinmez. Ayarlar'dan yedek al; özgün aktarım paketini kontrol et. Ödev bulunamadı ekranı, bilinmeyen veya doğrulanamayan ödeve erişildiğini belirtir; ödev QR'ını yeniden al. Ayrıntılar: [Yeni araçlar ve veri uyarıları](YENI-ARACLAR.md).

Normal testin öğrenme göstergeleri güncellenir; araştırmanın özgün A/B sonucu korunur. Serbest metin gerekçeleri öğretmen incelemesinden önce otomatik doğru sayılmaz. Aynı geri bildirimin ikinci kez alınması puanı tekrar artırmaz.

## Paylaşım sınırları

İki cihazın da güncel sürümü kullanması gerekir. Paylaşılan paketler şifreli veya imzalı değildir; QR sağlama toplamı kimlik doğrulamaz. Sınıf Modu yüksek güvenlikli sınav sistemi değildir. Kişisel verileri ve araştırma izinlerini paylaşım öncesinde değerlendir.
