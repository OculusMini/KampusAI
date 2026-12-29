# Yapay zekâ araçları, Yanlıştan Deneye ve Glass UI

## Öğrenciye yansıyan değişiklikler

- Konu sonu testinde geçerli sorular, eksik zorluk etiketi veya kısa parti nedeniyle topluca atılmaz. Normal çalışma testleri genellikle iki üretim isteğiyle hazırlanır. Eksik havuzda en çok bir ek parti istenir; iç içe biçim tekrarları yapılmaz.
- Tamamlanmış ve doğrulanan soru nesneleri, devamındaki JSON bozulursa korunur. Cevap anahtarı olmayan, yinelenen şıkları bulunan veya eksik sorular teste alınmaz. Cevap anahtarındaki `"2"` gibi sayısal dizgeler indeks olarak okunur.
- On geçerli soru oluşursa havuz saklanır. Daha az soru oluşursa öğrenciye kısa test hazırlandığı bildirilir; boş havuzda konu örnekleri ve yeniden deneme sunulur. Araştırma bankasının sabit zorluk dağılımı ve doğrulama sözleşmesi korunur.
- Ortak AI katmanı kök JSON dizilerini, Markdown kod çitlerini, JSON sonrasındaki açıklamayı ve dizge dışındaki fazla virgülleri işler. Kesilmiş JSON tamamlanmış gibi kabul edilmez. Şema doğrulaması ve en çok bir düzeltme isteği ortak katmandadır.
- Çözüm kontrolü, Feynman, ders içeriği ve deneme simülasyonunda iç içe tekrar istekleri kaldırıldı. Yerel yapılandırılmış üretim `think:false` ile başlar. Destekleyen OpenAI uyumlu servislerde JSON modu kullanılır; desteklemeyen uç noktada bir kez sade isteğe dönülür.
- Araçlar ortak bağlantı seçimini tekrar kullanır. Eşzamanlı yerel ilk yoklamalar birleştirilir. Sohbetin seçili modeli korunur.

## Yanlıştan Deneye

Test sonucundaki yanlış sorudan veya Yanlış Defteri'nden **Yanlıştan deneye** açılır. Kayıtlı sorunun kazanım anahtarı mevcut deney bağlantılarıyla eşleştirilir. Eşleşme yoksa ilgisiz bir deney önerilmez; konu ve deney kataloğu bağlantıları gösterilir.

Öğrenci tahmin, değişken değiştirme, gözlem ve açıklama adımlarını tamamlar. Sonra ilk soruyu yeniden cevaplar. Günlük taslağı ve en son 20 cevap denemesi yerelde saklanır. Bu akış AI veya sensör izni gerektirmez. Doğru tekrar cevabı, yanlış kaydını otomatik öğrenildi olarak işaretlemez; özgün sorunun tekrarı aktarım testi olarak sunulmaz.

## Glass UI

Web/PWA, Electron ve Capacitor aynı `css/glass-platform.css` dosyasını kullanır. Açık ve koyu renkler, cam kenarlar, yarı saydam kartlar, bilgisayarda simge şeridi ve telefonda yüzen alt menü ortak sistemdedir. Native güvenli ekran boşlukları ve klavye davranışı korunur.

İçerik kartlarında ve mesaj alanında backdrop blur kullanılmaz. Bulanıklık yalnızca gezinme ve açılır yüzeylerdedir: normalde bilgisayarda 16, telefonda 8 piksel. Saydamlık/hareket azaltma, düşük GPU, yüksek kontrast, renk paletleri, okuma ve kişisel görünüm ayarları korunur. Ana metin ve yüzey kontrastı tarayıcıda ölçülür.

## Doğrulama

- `npm test` — mevcut test paketi ve AI araç regresyonları.
- `npm run lint` — JS sözdizimi, uyumluluk ve HTML dosya başvuruları.
- `node node_modules/typescript/bin/tsc -p tsconfig.check.json` ve `tsconfig.discovery.json`.
- `npm run test:ai-tools-ui` — gerçek işlem hattına sentetik sağlayıcı yanıtları; 10 soruluk test bitirme, kayıttan deney açma, dört günlük adımı, tekrar cevabı, mobil taşma ve servis kesintisinde konuya dönüş.
- `npm run test:glass-platform` — 72 açık/koyu ekran düzeni; 320, 390, 412, 820, 1024 ve 1440 piksel; güvenli alanlar, simge şeridi ve görünüm tercihleri.
- `tools/glass-ui-check.mjs`, `tools/polish-ui-check.mjs`, `tools/customization-ui-check.mjs`, `tools/appearance-ui-check.mjs`, `tools/desktop-workspace-ui-check.mjs`, `tools/navigation170-check.mjs`, `tools/generation-ui-check.mjs`.

AI kontrolleri sentetik yanıtlarla güvenilirlik ve istek davranışını sınar; canlı sağlayıcının yanıt süresi veya içerik doğruluğu ölçümü değildir. Görünüm boyut testleri fiziksel telefon veya imzalı native paket testi değildir.

## Dağıtım

`tools/build-web.mjs` aynı kaynakları web, `desktop/app` ve `mobile/www` hedeflerine hazırlar. Kurulum dosyası (EXE/APK/DEB/AppImage) oluşturma ve yayınlama ayrı işlemlerdir. `js/config.js` içindeki herkese açık Cloudflare sunucu adresi bütün paketlere taşınır; dolu bir `DA_SERVER_URL` değeriyle değiştirilebilir. Boş ortam değişkeni bu varsayılanı silmez. Kullanıcı API anahtarları dağıtıma eklenmez. `npm run test:build-config`, varsayılanı, özel adresi ve hatalı ayarın mevcut çıktıyı bozmadan reddedilmesini kontrol eder.
