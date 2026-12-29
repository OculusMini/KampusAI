# KampüsAI 1.79.0

- Açılış: 1,65 saniyelik sonlu animasyon. Başlatma işlemini bekletmez; dokunma veya klavyeyle geçilir. Hareket azaltmada kapalıdır. Modelin hazır olduğuna ilişkin yapay durum bilgisi göstermez.
- Rehber: sekiz canlı tur bölümü, tüm araç kataloğu, kategori/amaç araması, kullanım adımları ve doğrudan açma bağlantıları. Tanıtım ayar değişikliği, model indirme veya izin onayı başlatmaz.
- AI ayarları: üç çalışma modu; internet yanıt tercihi, isteğe bağlı model indirme, kapalı gelişmiş bağlantılar ve ayrı mikrofon bölümü. Deneme işlemi geçici tercihleri geri alır. Model indirme yalnız indirme düğmesiyle başlar.
- Bilgi notları: ana ekrana genel uyarı eklenmez. Son AI yanıtı, seçilmiş fotoğraf, paylaşım veya ölçüm kaynağı yanında bağlama uygun açıklama açılır. Gerçek hata ve işlem durumu mesajları görünür kalır.
- Almanca: 1.332 anahtarlı arayüz metni ve eski iki dilli bileşenler için derlenmiş yerel katalog. Temel menü, kontrol, ayar ve rehber metinleri gözden geçirildi. Değişken yer tutucuları otomatik denetlenir. Çalışırken çeviri hizmeti veya model gerekmez. Kullanıcı kayıtları ve üretilmiş AI metinleri DOM üzerinden çevrilmez.
- Ders kaynakları: kaynak metinlerin dili korunur. Arayüz dili seçimi bütün öğretim materyalini çevirmiş olarak sunulmaz.

`js/core/i18n.js` içindeki `pick(tr,en,de)` açık Almanca karşılığı veya yerel kataloğu kullanır. Sayılı metinler `format(template,vars)` ile değişkenleri korur. Yeni anahtarlar Türkçe/İngilizce/Almanca kataloglarında birlikte tutulmalı; `tools/experience-check.mjs` anahtar ve yer tutucu uyumunu doğrular.

`tools/experience-ui-check.mjs`: üç dilde masaüstü/telefon düzenleri, rehber kapsamı ve arama, açık eylemler, ayarların klavye kullanımı, geçici tercih geri alma, dilin yeniden açılışta korunması, model seçiminin indirme başlatmaması, tanıtım temizliği ve yanıta ait bilgi notları. AI test yanıtları kontrollü örnektir; gerçek model doğruluğu iddiası değildir.

`UI_LANGUAGE=de node tools/all-features-ui-check.mjs`: Almanca seçiliyken 178 rota, iki ekran genişliğinde açılır. Rapor `dist/qa/all-features-report-de.json` dosyasına yazılır. Kamera, mikrofon ve fiziksel cihaz doğrulaması ayrı kapsamdır.

Yayın önceki Cloudflare sitesi ve itch.io kanallarını kullanır. `tools/release-classroom.mjs --version 1.79.0 --build` yeni kontrolleri de çalıştırır; dört paket ve indirilen içerik doğrulanmadan `--publish` geçmez.
