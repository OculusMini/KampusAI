# KampüsAI 1.70.2

- Yan menüde kalan Favorilerim/sabitlenenler grubu tamamen kaldırıldı.
- Önceki sürümden kalan menü HTML’i de temizlenir; kayıtlı favoriler grubu geri getiremez.
- Kaydedilmiş favoriler korunur, Favorilerim aracı üzerinden yönetilebilir.
- Dolu favori listesiyle sayfa yenileme ve menü kontrolleri doğrulandı.

- Erişilebilirlikte yazı boyutu, karşıtlık ve hareket ayarları doğrudan görünür; okuma yardımcıları ile ses/titreşim açılır gruplarda. Mevcut tercihler ve tek dokunuşla okuma desteği korunur.
- AI doğruluk uyarısı mesaj alanının altındaki **Bilgi ve doğruluk** bölümüne taşındı. Karşılama ekranındaki teknik model/bağlantı satırı kaldırıldı; model seçici ve hata bildirimleri korunur.
- Sensör, sismograf, fizik, sanal deney, bilim ağı ve gökyüzü ekranlarında **Ölçüm ve model sınırları** bilgisi bulunur. Sismografın mevcut görünür deprem uyarısı korunur.
- Açılır seçim listeleri tema renklerini kullanır. `base-select` destekleyen tarayıcılarda seçim penceresi de temalıdır; diğer tarayıcılar ve mobil işletim sistemi pencereleri yerel seçim davranışını korur.
- Mobilde anahtar düğmesinin genişliğini bozan genel checkbox stili düzeltildi.

## Doğrulama

`tools/accessibility1702-ui-check.mjs`: açık/koyu tema; 320, 390, 768 ve 1440 px; klavyeyle grup açma; ayar saklama/sıfırlama; anahtar geometrisi; bilgi bölümleri; teknik satırın kaldırılması; desteklenen tarayıcıda gerçek seçim penceresi. Ses/model yanıt doğruluğu bu arayüz testinin konusu değildir. CI tarayıcı ve paket testleri ayrıca çalışır; fiziksel her telefonun yerel seçim penceresi test edilmiş sayılmaz.
