> **Tarihsel belge (1.99.3).** Ortak yapay zekâ istasyonu ve öğretmen istasyon paneli uygulamadan kaldırıldı; bilimsel denetim ve tanısal öğretmen sürüyor. Eski kayıtlar cihazda ve yedekte korunur; aşağıdaki anlatım yalnız geçmiş sürümler içindir.

# KampüsAI: ortak istasyon, bilimsel denetim ve tanısal öğretmen

## Uygulama sırası

1. Var olan Electron LAN sunucusuna rol ayrımı, sınırlı kuyruk, süre aşımı, iptal ve içeriksiz ölçümler ekle. Ollama ve cihazın OpenAI uyumlu llama-server motorunu aynı istemci protokolüyle sun.
2. AI yanıtlarını ekrana vermeden önce güvenli aritmetik/birim kurallarıyla incele. En fazla bir düzeltme iste; çelişki sürerse metni engelle. Kapsanmayan iddiaları doğrulanmış sayma. Kaynak bağlantılarını yalnız yerel kayıt kimliklerinden oluştur.
3. Yanlış cevaplarda tam açıklamayı ertele. Desteklenen soru ailelerinde ölçülen ara adımlardan hata hipotezi çıkar; desteklenmeyenlerde öz değerlendirme kullan ve kesin tanı üretme.
4. Ortak, sade ve erişilebilir arayüzler; kaynakları, gizliliği ve ölçüm kapsamını görünür tut.
5. Birim, gerçek HTTP entegrasyonu, güvenlik ve iki ekran boyutunda UI testleri; ardından mevcut regresyonlar, Windows/Linux/APK paketleri ve yayın ön kontrolü.

## Dizinler

```text
desktop/station.js                   # LAN kimlik kontrolü, kuyruk, anonim toplulaştırma
desktop/station-backend.js           # yalnız loopback Ollama/llama-server adaptörü
js/ai/scientific-audit.js             # saf kural motoru ve bir düzeltme geçidi
js/data/science-references.js         # sınırları belli denetim kaynakları
js/modules/shared-station.js          # bağlantı, açık paylaşım, öğretmen paneli
js/modules/diagnostic-model.js        # tekrarlanabilir çok turlu karar ağacı
js/modules/diagnostic-teacher.js      # öğrenci akışı ve ayrı yerel araştırma kayıtları
js/modules/audit-workbench.js         # öğretmen onaylı küme içe aktarma/karşılaştırma
css/classroom-workspace.css           # ortak sade ekranlar
tools/classroom-*-check.mjs            # birim / HTTP / UI testleri
tools/release-classroom.mjs            # yerel CI/CD giriş noktası
```

## Sınırlar ve gizlilik

- Öğretmen yetkisi öğrenci bağlantı kodundan türetilemez. Varsayılan öğretmen paneli yalnız ana bilgisayardaki doğrulanmış Electron IPC üzerinden açılır. Uzak öğretmen erişimi yalnız TLS ile yapılandırılan bağımsız sunucuda mümkündür.
- Yerel HTTP, ağ trafiğini şifrelemez. Güvenilen okul ağı içindir; internet port yönlendirmesi yapılmaz. TLS kullanıldığında mevcut sertifika doğrulaması korunur. HTTPS web uygulamasından HTTP LAN erişimi tarayıcı tarafından engellenebilir; kurulu istemci veya yönetilen HTTPS istasyonu gerekir.
- Soru metinleri çıkarım sırasında yalnız bellekte taşınır; sunucu bunları, IP adreslerini veya isimleri günlüklemez. Öğretmene yalnız açıkça seçilmiş konu kategorileri, en az üç ayrı geçici oturum paylaştığında gösterilir. Bu eşik kesin anonimlik garantisi değildir.
- Tamamlama, öğrencinin açıkça bildirdiği görev tamamlamadır. Çıkarımın HTTP başarısı ayrı ölçülür. İnternet yok bilgisi istemcinin ağ göstergesine dayanır; gerçek dış ağ erişiminin kanıtı sayılmaz.
- Matematik denetimi tüm bilimsel doğruluğu kanıtlamaz. Desteklenen kurallar ve kaynak eşleşmeleri ayrı raporlanır. Öğretmen değerlendirmesi olmadan hata azaltma yüzdesi iddia edilmez.
- Tanısal sonuç bir hata hipotezidir; yetenek veya öğrenme bozukluğu tanısı değildir. Araştırma ve günlük çalışma sonuçları karıştırılmaz. Karşılaştırma grubu seçimi ve öğretmen onayı açık kayıtlarla saklanır.

## Yayın

GitHub yayın kaynağı değildir. Mevcut Cloudflare statik site + itch.io indirme kanalları korunur. Yerel makinedeki CI betiği test → paket → itch.io yükle/indir → SHA256 → site sürümü → Cloudflare sırasını izler. Şifre ve anahtarlar kaynak kodunda veya günlüklerde bulunmaz. Bu görevde üretim yayını için hazırlık yapılır; doğrulama geçmeyen sürüm canlıya çıkarılmaz.
