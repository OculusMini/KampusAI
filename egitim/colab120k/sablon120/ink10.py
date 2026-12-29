"""Adım 10 (T.C. İnkılap Tarihi ve Atatürkçülük) — 120K için yazılmış yeni Maarif bilgi tabloları: Atatürk'ün hayatı ve eserleri,
TBMM'nin kararları, Millî Mücadele ve Cumhuriyet dönemi isyanları, yeni yenilikler ve amaçları, siyasi partiler, Atatürk dönemi dış
politika sorunları. Ders kitabı düzeyindeki yerleşik bilgilerdir; 100K İnkılap tablolarındaki satır/özellik çiftleri tekrar edilmez."""
from kayit import Kayit
from sablonlar.tablo import T

KAYIT = Kayit("inkilap", "INK")
K = KAYIT
U1, U2, U3, U4 = ("1. Ünite: Atatürk ve Millî Mücadele'ye Hazırlık", "2. Ünite: Millî Mücadele ve TBMM", "3. Ünite: Atatürkçülük ve İnkılaplar",
                  "4. Ünite: Atatürk Dönemi İç ve Dış Politika")

T(K, "ataturk_hayat", "dönem ya da olay", "INK-K01", 12, U1, "Mustafa Kemal'in hayatı ve askerî başarıları", ("ad", "aciklama"), [
    ("Doğumu", "1881'de Selanik'te doğdu"),
    ("Selanik Askerî Rüştiyesi", "matematik öğretmeni Mustafa Bey ona 'Kemal' adını verdi"),
    ("Harbiye ve Harp Akademisi", "1905'te kurmay yüzbaşı olarak mezun oldu"),
    ("Vatan ve Hürriyet Cemiyeti", "1905'te Şam'da arkadaşlarıyla birlikte kurdu"),
    ("Trablusgarp Savaşı", "1911'de Derne ve Tobruk'ta İtalyanlara karşı savaştı"),
    ("Çanakkale Cephesi", "1915'te Anafartalar Grup Komutanı olarak düşmanı durdurdu"),
    ("Kafkas Cephesi", "1916'da Muş ve Bitlis'i Ruslardan geri aldı"),
    ("Suriye-Filistin Cephesi", "1918'de Yıldırım Orduları Grup Komutanı olarak çekilmeyi düzenli yönetti"),
], {"aciklama": ("açıklaması", "Açıklaması", "{ad}: {deger}.")})

T(K, "tbmm_karar", "TBMM kararı", "INK-K04", 12, U2, "TBMM'nin Millî Mücadele dönemindeki kararları", ("ad", "amac"), [
    ("Hıyanet-i Vataniye Kanunu", "TBMM'ye karşı ayaklanmaları ve vatana ihaneti cezalandırmak"),
    ("İstiklal Mahkemeleri", "kanunları hızla uygulamak ve asker kaçaklarını yargılamak"),
    ("Teşkilat-ı Esasiye Kanunu", "yeni devletin ilk anayasası olarak millî egemenliği esas almak"),
    ("Başkomutanlık Kanunu", "Mustafa Kemal'e meclisin yetkilerini üç aylığına vererek orduyu güçlendirmek"),
    ("Tekâlif-i Milliye Emirleri", "ordunun ihtiyaçlarını halkın katkısıyla karşılamak"),
    ("Düzenli ordunun kurulması", "Kuva-yi Milliye'nin yerine disiplinli bir ordu oluşturmak"),
    ("İstiklal Marşı'nın kabulü", "millî mücadele ruhunu yansıtan bir marşı resmîleştirmek"),
], {"amac": ("amacı", "Amacı", "{ad}: {deger}.")})

T(K, "isyan", "ayaklanma", "INK-K04", 12, U2, "Millî Mücadele ve Cumhuriyet döneminde ayaklanmalar", ("ad", "ozellik"), [
    ("Anzavur Ayaklanması", "İstanbul hükümetinin kışkırttığı, Balıkesir çevresindeki padişah yanlısı ayaklanma"),
    ("Kuva-yi İnzibatiye", "İstanbul hükümetinin Millî Mücadele'yi bastırmak için kurduğu kuvvet"),
    ("Çerkez Ethem Ayaklanması", "düzenli orduya katılmayı reddeden Kuva-yi Milliye liderinin ayaklanması"),
    ("Koçgiri Ayaklanması", "Sivas çevresinde çıkan ve itilaf devletlerince desteklenen ayaklanma"),
    ("Şeyh Sait Ayaklanması", "1925'te çıkan, Takrir-i Sükûn Kanunu'nun çıkarılmasına yol açan ayaklanma"),
    ("Menemen Olayı", "1930'da Kubilay'ın şehit edildiği irtica olayı"),
    ("İzmir Suikast Girişimi", "1926'da Mustafa Kemal'e karşı planlanan ve önlenen suikast"),
], {"ozellik": ("özelliği", "Özelliği", "{ad}: {deger}.")})

T(K, "inkilap_amac", "yenilik", "INK-K05", 12, U3, "İnkılapların amaçları", ("ad", "amac", "alan"), [
    ("Soyadı Kanunu", "toplumsal hayatta karışıklığı önlemek ve aileleri ayırt edebilmek", "toplumsal hayat"),
    ("Ölçü ve tartıda metre sisteminin kabulü", "ölçü birliğini sağlayıp Batı ile ilişkileri kolaylaştırmak", "toplumsal hayat"),
    ("Uluslararası takvim ve saatin kabulü", "zaman ölçüsünde dünyayla uyumu sağlamak", "toplumsal hayat"),
    ("Hafta tatilinin pazar gününe alınması", "ticari ve ekonomik ilişkilerde Batı ile uyumu sağlamak", "toplumsal hayat"),
    ("Harf İnkılabı", "okuma-yazmayı kolaylaştırıp okur-yazar oranını artırmak", "eğitim ve kültür"),
    ("Millet Mektepleri", "halka yeni Türk harflerini öğretmek", "eğitim ve kültür"),
    ("Üniversite reformu", "Darülfünunu çağdaş bir üniversiteye dönüştürmek", "eğitim ve kültür"),
    ("Teşvik-i Sanayi Kanunu", "özel girişimi destekleyerek sanayileşmeyi hızlandırmak", "ekonomi"),
    ("Kabotaj Kanunu", "kıyılarda taşımacılık hakkını Türk gemilerine vermek", "ekonomi"),
    ("Merkez Bankası'nın kurulması", "para politikasını millî bir kurumla yönetmek", "ekonomi"),
], {"amac": ("amacı", "Amacı", "{ad}: {deger}."), "alan": ("ait olduğu alan", "Ait olduğu alan", "{ad}: {deger}.")}, capraz=True)

T(K, "ataturk_eser", "eser ya da konuşma", "INK-K06", 12, U3, "Atatürk'ün eserleri ve konuşmaları", ("ad", "ozellik"), [
    ("Nutuk", "1927'de CHP kurultayında okunan, Millî Mücadele'yi anlatan büyük söylev"),
    ("Gençliğe Hitabe", "Nutuk'un sonunda yer alan, gençliğe Cumhuriyeti emanet eden konuşma"),
    ("Onuncu Yıl Nutku", "1933'te Cumhuriyet'in onuncu yılında yapılan konuşma"),
    ("Geometri", "geometri terimlerini Türkçeleştiren ders kitabı"),
    ("Medeni Bilgiler", "vatandaşlık bilgilerini anlatan, Afet İnan'a yazdırılan eser"),
    ("Söylev ve Demeçler", "Atatürk'ün meclisteki ve halka yaptığı konuşmaların toplandığı eser"),
], {"ozellik": ("özelliği", "Özelliği", "{ad}: {deger}.")})

T(K, "parti", "siyasi parti", "INK-K08", 12, U4, "Cumhuriyet döneminde siyasi partiler", ("ad", "kurucu", "ozellik"), [
    ("Cumhuriyet Halk Fırkası", "Mustafa Kemal", "1923'te kurulan ilk siyasi parti"),
    ("Terakkiperver Cumhuriyet Fırkası", "Kâzım Karabekir", "1924'te kurulan, Şeyh Sait Ayaklanması sonrası kapatılan ilk muhalefet partisi"),
    ("Serbest Cumhuriyet Fırkası", "Ali Fethi Okyar", "1930'da kurulan ve kısa sürede kendini kapatan muhalefet partisi"),
    ("Millî Kalkınma Partisi", "Nuri Demirağ", "1945'te kurulan, çok partili hayata geçişin ilk partisi"),
    ("Demokrat Parti", "Celal Bayar ve arkadaşları", "1946'da kurulup 1950 seçimleriyle iktidara gelen parti"),
], {"kurucu": ("kurucusu", "Kurucusu", "{ad}: {deger}."), "ozellik": ("özelliği", "Özelliği", "{ad}: {deger}.")})

T(K, "dis_politika", "dış politika sorunu", "INK-K07", 12, U4, "Atatürk dönemi dış politika sorunları", ("ad", "cozum"), [
    ("Musul sorunu", "1926 Ankara Antlaşması ile Musul Irak'a bırakıldı"),
    ("Nüfus mübadelesi sorunu", "1930 Ankara Antlaşması ile Yunanistan'la çözülüp dostluk kuruldu"),
    ("Yabancı okullar sorunu", "okullar Türk kanunlarına bağlanarak çözüldü"),
    ("Osmanlı borçları sorunu", "Lozan'da paylaştırıldı; taksitlerin ödenmesi 1954'te tamamlandı"),
    ("Boğazlar sorunu", "1936 Montrö Boğazlar Sözleşmesi ile Boğazlar Türk egemenliğine girdi"),
    ("Hatay sorunu", "1939'da Hatay Devleti meclis kararıyla Türkiye'ye katıldı"),
    ("Milletler Cemiyeti'ne giriş", "1932'de Türkiye davetle Milletler Cemiyeti'ne üye oldu"),
], {"cozum": ("sonucu", "Sonucu", "{ad}: {deger}.")})

T(K, "cumhuriyet_kisi", "şahsiyet", "INK-K01", 12, U1, "Millî Mücadele ve Cumhuriyet döneminin önemli şahsiyetleri", ("ad", "katki"), [
    ("Refet Bele", "Mudanya Ateşkesi'nden sonra Doğu Trakya'yı teslim aldı"),
    ("Kara Fatma", "Kuva-yi Milliye'de savaşan kadın kahraman"),
    ("Yörük Ali Efe", "Aydın çevresinde Yunan işgaline karşı savaşan Kuva-yi Milliye önderi"),
    ("Mustafa Necati", "Harf İnkılabı döneminde Maarif Vekili olarak çalıştı"),
    ("Mahmut Esat Bozkurt", "Türk Medeni Kanunu'nun hazırlanmasına öncülük eden Adalet Bakanı"),
    ("Celal Bayar", "Türkiye İş Bankası'nın kurucu genel müdürü ve 3. Cumhurbaşkanı"),
    ("Afet İnan", "Türk Tarih Kurumu çalışmalarında yer alan tarihçi"),
    ("Sabiha Gökçen", "Türkiye'nin ve dünyanın ilk kadın savaş pilotlarından"),
], {"katki": ("katkısı", "Katkısı", "{ad}: {deger}.")})

T(K, "ekonomi_kurum", "ekonomik kurum", "INK-K05", 12, U3, "Cumhuriyet döneminde kurulan ekonomik kurumlar", ("ad", "alan"), [
    ("Türkiye İş Bankası", "ilk ulusal özel banka (1924)"), ("Türkiye Sanayi ve Maadin Bankası", "sanayi ve madenciliği kredilendirme (1925)"),
    ("Merkez Bankası", "para basma ve para politikası (1930)"), ("Sümerbank", "dokuma başta olmak üzere devlet sanayisi (1933)"),
    ("Etibank", "madencilik ve enerji yatırımları (1935)"), ("Denizcilik Bankası", "deniz taşımacılığı (1938)"),
], {"alan": ("görev alanı", "Görev alanı", "{ad}: {deger}.")})

T(K, "egitim_kultur", "eğitim ve kültür yeniliği", "INK-K05", 12, U3, "Eğitim ve kültür alanındaki yenilikler", ("ad", "islev"), [
    ("Tevhid-i Tedrisat Kanunu", "bütün eğitim kurumlarını Maarif Vekâletine bağlayarak öğretimi birleştirdi"),
    ("Maarif Teşkilatı Kanunu", "eğitim örgütünü yeniden düzenledi"),
    ("Halkevleri", "halkı kültür, sanat ve spor etkinlikleriyle eğitmek için açıldı"),
    ("Ankara Hukuk Mektebi", "yeni hukuk sistemine hukukçu yetiştirmek için açıldı"),
    ("Dil ve Tarih-Coğrafya Fakültesi", "Türk dili ve tarihi araştırmaları için Ankara'da açıldı"),
    ("Devlet Konservatuvarı", "müzik ve sahne sanatlarında sanatçı yetiştirmek için kuruldu"),
    ("Köy Enstitüleri", "köylerin öğretmen ve teknik eleman ihtiyacını karşılamak için açıldı"),
], {"islev": ("işlevi", "İşlevi", "{ad}: {deger}.")})

T(K, "lozan_madde", "Lozan'da ele alınan konu", "INK-K03", 12, U2, "Lozan Barış Antlaşması'nın maddeleri", ("ad", "sonuc"), [
    ("Kapitülasyonlar", "tamamen kaldırıldı"),
    ("Osmanlı borçları", "Osmanlı'dan ayrılan devletler arasında paylaştırıldı"),
    ("Irak sınırı", "Musul meselesi İngiltere ile sonra görüşülmek üzere bırakıldı"),
    ("Yunanistan sınırı", "Meriç Nehri sınır kabul edildi; Karaağaç savaş tazminatı karşılığı alındı"),
    ("Boğazlar", "uluslararası bir komisyona bırakıldı ve çevresi silahsızlandırıldı"),
    ("Azınlıklar", "Türk vatandaşı sayıldı"),
    ("Nüfus mübadelesi", "Türkiye'deki Rumlarla Yunanistan'daki Türkler karşılıklı değiştirildi"),
    ("Ege adaları", "Gökçeada ve Bozcaada Türkiye'ye, diğer adaların çoğu Yunanistan'a bırakıldı"),
], {"sonuc": ("karara bağlanma biçimi", "Sonucu", "{ad}: {deger}.")})

T(K, "mondros_madde", "Mondros maddesi", "INK-K02", 12, U1, "Mondros Ateşkes Antlaşması'nın maddeleri", ("ad", "sonuc"), [
    ("7. madde", "İtilaf devletlerine güvenliklerini tehdit eden her yeri işgal etme hakkı verdi"),
    ("24. madde", "altı vilayette karışıklık çıkarsa buraların işgal edilebileceğini öngördü"),
    ("Boğazların açılması", "İtilaf donanmalarının İstanbul'a gelmesinin yolunu açtı"),
    ("Ordunun terhis edilmesi", "Osmanlı Devleti'ni savunmasız bıraktı"),
    ("Haberleşme ve ulaşımın denetimi", "demiryolları ve telgrafın İtilaf devletlerinin denetimine girmesini sağladı"),
], {"sonuc": ("sonucu", "Sonucu", "{ad}: {deger}.")})
