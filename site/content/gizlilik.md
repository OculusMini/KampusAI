# KampüsAI Gizlilik ve Kişisel Verilerin Korunması Notu

Son güncelleme: 22 Aralık 2026 · KampüsAI 1.99.0

KampüsAI, lise öğrencileri için ücretsiz bir YKS çalışma uygulamasıdır. Kullanıcılarının çoğu 18 yaşından küçük olduğu için uygulama **mümkün olan en az veriyle** çalışacak şekilde tasarlandı. Bu not, 6698 sayılı Kişisel Verilerin Korunması Kanunu'nun (KVKK) temel ilkeleri gözetilerek hazırlanmıştır.

## Kısaca

Öğretmenin davetiyle çevrimiçi bir sınıfa katıldığında adın ve okul numaran KampüsAI sınıf sunucusuna gönderilir. Öğretmenin sınıf listesini, ödevin açılma ve teslim zamanını, teslim durumunu ve puanını görebilir. Sunucu teslim ettiğin cevapları ve sınıf ödevlerini saklar. Diğer öğrenciler yalnızca sınıf mevcudunu ve kendi ödevlerini görür. Sınıftan ayrıldığında önceki ödevlerin öğretmenin raporunda kalır. Cihaz değiştirdiğinde öğretmeninden sana özel bir erişim bağlantısı isteyebilirsin.

- Hesap açılmaz. Genel kullanımda e-posta, telefon veya T.C. kimlik numarası istenmez. Sınıf Modu paylaşımında öğrenci kodu/adı kullanıcı tarafından girilebilir.
- Kayıtların (denemeler, testler, yanlış defteri, program, notlar, isteğe bağlı adın) varsayılan olarak **kendi cihazında** saklanır. İsteğe bağlı eşitleme ve paylaşım yolları aşağıda açıklanmıştır.
- Cihaza indirilen yapay zekâ yanıtı yerelde üretir. İsteğe bağlı internet araması, eşitleme ve eğitim katkısı kendi veri akışını kullanır.
- Reklam, üçüncü taraf analiz/izleme aracı veya veri satışı yoktur. Çalışma önerileri ve öğrenme göstergeleri uygulamanın kendi eğitim kayıtlarından hesaplanır.

## Veri nereye gider?

| Durum | Ne gönderilir | Nereye | Saklanır mı |
| --- | --- | --- | --- |
| Cihazdaki yapay zekâ (Qwen3.5-4B) | Yerel yanıt için hiçbir şey | — | — |
| Eğitime katkı (isteğe bağlı) | İzin açıldıktan sonra gönderilen yeni soru veya konu isteği, varsa ders bilgisi ve ayrıca izin verilmişse soru fotoğrafı | KampüsAI’nin Cloudflare katkı servisi, doğrulamadan sonra eğitim için KampüsAI’nin yerel bilgisayarı | Sunucudaki kayıt Katkılarım üzerinden silinebilir |
| Eşleştirilmiş bilgisayar / Ollama | Soru, fotoğraf | Kullanıcının kendi bilgisayarı (aynı Wi-Fi) | Yalnızca o bilgisayarda |
| İnternet modu | Soru, eklenen fotoğraf; "Verilerim" açıksa soruyla ilgili kayıtlar | KampüsAI sunucusu (Cloudflare) üzerinden sunucuda etkin Gemini veya yalnızca metin için NVIDIA. Kendi Gemini anahtarı ya da OpenAI-uyumlu sağlayıcı yapılandırılmışsa istek o seçili hizmete gönderilir | KampüsAI Worker soru içeriğini saklamaz. Dış sağlayıcının kendi veri koşulları geçerlidir; Google Gemini kullanıldığında Google'ın geçerli koşulları uygulanır |
| Çapraz kontrol (isteğe bağlı, başlangıçta kapalı) | Yerel modelin cevapladığı sorunun metni; soru fotoğrafı yalnızca ayrıca izin verilirse. Kayıtlı ad ve kodlar ile okul, telefon ve e-posta gibi bilgiler gönderilmeden önce cihazda maskelenir; maskeleme her kişisel bilgiyi yakalayamayabilir, bu yüzden soruya kişisel bilgi yazma | Yapay zekâ ayarlarında seçili internet modeli (İnternet modu satırındaki hizmetler) | İki kısa sonuç yalnızca cihazda, sohbetle birlikte; eşitlemeye katılmaz |
| Kota sayacı (internet modu) | Rastgele cihaz numarası, IP adresi | KampüsAI sunucusu | Yalnızca soru sayısı; her gün silinir |
| Cihazlar arası eşitleme (isteğe bağlı) | Eşitlenen kayıtlar | KampüsAI sunucusu, 12 karakterlik rastgele koda bağlı | Kullanıcı silene kadar. HTTPS ile aktarılır |
| Deneylerde AR, Hologram ve El ile kontrol (kamera) | Hiçbir şey: görüntü yalnızca ekranda arka plan ya da cihazda yüz ve el konumunu bulmak için kullanılır | — | Hayır; görüntü kaydedilmez, çıkınca kamera kapanır |
| Belgeden Çalışma Paketi | Belgenin düzenleyip gönderdiğin metin bölümü | Seçili AI sağlayıcısı | Özgün dosya saklanmaz; kaynak metin ve paket cihazda, isteğe bağlı eşitleme/yedekte |
| Ödev ve defter fotoğrafları | Yalnız okuma düğmesine basınca seçilen fotoğrafın boyutu azaltılmış kopyası | Seçili AI sağlayıcısı | Fotoğraf saklanmaz; kontrol edip kaydettiğin görev/not cihazda, isteğe bağlı eşitleme/yedekte |
| Sözlü Sınav Provası | Soru hazırlamak için kaynak; geri bildirim için kaynak/soru/yanıt. Ses tanıma cihaz/tarayıcı hizmeti veya ayarlı transkripsiyon sağlayıcısı kullanır | Seçili hizmet/AI sağlayıcısı | Ses kalıcı saklanmaz; sorular, yazılı yanıtlar ve geri bildirim cihazda, isteğe bağlı eşitleme/yedekte |
| Yazılı Sınavlar | Hiçbir şey; cevaplar ve puanlar yalnızca cihazda saklanır. Yalnızca "Yapay zekâ puanlasın" ya da "Yapay zekâyla yeni yazılı hazırla" seçilirse soru, ölçüt ve cevap metni seçili yapay zekâya gider | Seçili yapay zekâ (yalnızca isteğe bağlı) | Cevap taslakları ve puanlar cihazda |
| İngilizce Konuşma Pratiği | Sesin yazıya çevrilmesi: Android uygulamasında telefonun ses tanıması (İngilizce dil paketi indirildiyse internetsiz), tarayıcıda tarayıcının ses tanıma hizmeti, Windows uygulamasında ses kaydı. Değerlendirme için söylediğin cümle ve öğretmenin sorusu | Telefonun/tarayıcının ses tanıma hizmeti; Windows'ta ve değerlendirmede seçili yapay zekâ | Ses kaydı saklanmaz; yalnızca puanlar, düzeltmeler ve "Benim cümlelerim" cihazda |
| Konuşan Kavramlar | Kavrama sorduğun soru; "Doğal ses" açıksa cevap metni ses için Google Gemini'ye (kendi anahtarınla) | Seçili yapay zekâ; doğal seste Google Gemini | Konuşma kaydedilmez |
| Formül Defteri | Hiçbir şey; formüller uygulamanın içindedir | — | Yıldızladıkların yalnızca cihazda |
| Yapay zekâ cevaplarına 👍 / 👎 ve "Soru hatalı" | Hiçbir şey; kayıt (soru, cevap, hata türü, yazdığın düzeltme) yalnızca cihazda tutulur. Yalnızca sen "Dışa aktar" dersen bir dosyaya yazılır | — | Cihazda; Ayarlar › Yapay zeka › Geri bildirimlerim sayfasından silinebilir |
| 3B Modeller, 3B Dünya Küresi | Hiçbir şey; tüm veri uygulamanın içindedir | — | Hayır |
| Konu Podcast'i, Hologram öğretmen | Hiçbir şey (sesli okuma cihazda); yalnızca "Yapay zekâyla daha doğal yap" seçilirse konu metni ve sesli öğretmende soru, seçili yapay zekâya gider | Seçili yapay zekâ | Podcast metni yalnızca cihazda saklanır |
| Videodan Çalış (YouTube bağlantısı) | Video bağlantısı ve istem | KampüsAI sunucusu üzerinden Google Gemini (ya da kendi Gemini anahtarın) | Hazırlanan özet yalnızca cihazda saklanır |
| Öğretmene gönderilen özet | Zayıf/unutulan konu kodları, ders bazında sayılar, isteğe bağlı takma ad | QR veya kodla doğrudan öğretmenin cihazına | Yalnızca öğretmenin cihazında |

## Gerekçe, eminlik ve araştırma kayıtları

Normal konu testlerinde gerekçe metni/seçimi, eminlik, ipucu basamakları ve soruda geçen süre test sonucuyla birlikte saklanır; isteğe bağlı cihaz eşitlemesi açıksa mevcut test kayıtlarıyla birlikte eşitlenir. Öğretmene gönderilen sınıf özetinde son değerlendirilmiş testlerin soru sayısı ve ipucusuz doğruluk oranı da bulunabilir; serbest gerekçe metni bu özete eklenmez.

Araştırma oturumları ve sonuçları ayrı yerel depodadır ve otomatik bulut eşitlemesine girmez. QR/kod/yerel dosya aktarımı yalnızca kullanıcı eylemiyle yapılır; takma katılımcı kodu, cevaplar, gerekçe indisleri, eminlik, ipucu ve süre izleri taşınır. Ad, sohbet, fotoğraf ve serbest gerekçe metni bu aktarıma eklenmez. Kodlar şifreli veya imzalı değildir; katılımcı kodları başka kayıtlarla ilişkilendirilebilir. Araştırma kayıtları genel yerel yedek dosyasına dahildir. **Araştırma modu → Araştırma verilerini sil** yalnızca bu cihazdaki araştırma kayıtlarını siler; daha önce başka cihaza aktarılan kopyalar o cihazdan ayrıca silinmelidir.

**Öğretmen gerekçe değerlendirmesi ayrı bir paylaşım eylemidir:** Öğrenci **Gerekçelerimi öğretmene gönder** düğmesini kullanınca serbest gerekçe metni, soru/cevap, eminlik, ipucu ve süreler öğretmene aktarılır. Öğretmenin puanları ve açıklaması öğrenciye geri paylaşılabilir. Yerel `reviews` kayıtları otomatik eşitlenmez, genel yedeğe dahildir. Normal testte öğrenci geri bildirimi içeri alırsa güncellenen testin öğretmen değerlendirmesi mevcut isteğe bağlı eşitlemeye dahil olur. Özgün araştırma sonucu değiştirilmez. Bu paketler de şifreli/imzalı değildir; öğretmen kimliği uygulama tarafından doğrulanmaz.

## QR Sınıf Modu ve haftalık karne

Sınıf Modu ödev ve sonuçları `meta` deposunda tutulur; öğrenci sonuçları konu bazında `quizzes` deposuna da yazılır. Bu depolar isteğe bağlı eşitleme kapsamındadır. QR paketleri öğrenci kodu/adı, cevap, eminlik ve süre bilgilerini taşıyabilir; gönderim kullanıcı eylemiyle yapılır. Haftalık karne yerel kayıtlardan üretilir; yazdırılan/PDF olarak alınan kopyaların paylaşımı kullanıcıya aittir.

## Gönüllü eğitim katkıları

“Sorularımla katkıda bulun” seçeneği başlangıçta kapalıdır. Açarsan yeni soru ve konu istekleri KampüsAI ekibinin incelemesi için otomatik olarak gönderilir. Soru fotoğrafları için ayrıca izin verebilirsin. Katkılar doğrulanırsa eğitimde kullanılabilir. Ad, okul, yüz ve iletişim bilgisi içeren soru veya fotoğrafları paylaşma. Deneme sonuçların ve önceki sohbet geçmişin katkıya eklenmez. Yapay zekâ ayarlarından izni kapatabilirsin.

**Yapay zekâ ayarları → Katkılarım** üzerinden bu tarayıcı profili veya uygulama kurulumuyla gönderdiğin içerikleri görebilir ve sunucu kaydını silebilirsin. Bu işlem, önceki eğitim ve model sürümlerini geriye dönük değiştirmez. Uygulamayı kaldırdıysan ya da site verisini temizlediysen, silme talebi için aşağıdaki iletişim adresini kullan.

## Haklarım

- **Erişim ve taşıma:** Ayarlar → Verilerini yedekle → Dışa aktar ile tüm verilerini bir dosya olarak alabilirsin.
- **Silme:** Ayarlar → "Tüm verileri sil" cihazdaki verileri siler. Eşitleme açıksa Ayarlar → Cihazlar arası eşitleme → "Sunucudaki verimi sil" sunucudaki kopyayı tamamen siler.
- **Vazgeçme:** İnternet modu ve eşitleme isteğe bağlıdır; Ayarlar'dan istediğin an kapatılabilir.

## ÖSYM soruları ve telif

Geçmiş YKS soruları yalnızca yapay zekâ modelini proje ekibinin bilgisayarında ölçmek için kullanılmıştır. Telif hakkı ÖSYM'ye ait olduğundan bu sorular uygulamaya, eğitim verisine ve kaynak koda konmamıştır; raporda yalnızca sonuç tabloları yer alır.

## Yapay zekâ hakkında uyarı

Yapay zekâ hata yapabilir. Cevap notlara dayandığında kaynağı [K1] gibi etiketlerle gösterilir. Önemli bilgileri ders kitabından veya öğretmeninden kontrol et.

## İletişim

Sorular ve silme talepleri için [alperenayleon@gmail.com](mailto:alperenayleon@gmail.com) adresine e-posta gönderebilir ya da Instagram'da [@AlposquiX](https://www.instagram.com/AlposquiX/) hesabına yazabilirsiniz.

Bu tanıtım sitesi çerez, analiz veya izleme aracı kullanmaz; tarayıcında bir şey saklamaz.
