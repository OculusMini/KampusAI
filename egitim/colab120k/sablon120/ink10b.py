"""Adım 10 (T.C. İnkılap Tarihi) — 23.12 eki: plandaki 11.000 soruyu tamamlamak için yazılmış yeni Maarif bilgi tabloları.
Atatürk'ün hayatındaki dönüm noktaları, Millî Mücadele basını, anayasa değişiklikleri, Atatürk dönemi kalkınma hamleleri, tarih ve dil
çalışmaları, TBMM'de hükûmet ve gruplar. Ders kitabı düzeyindeki yerleşik bilgilerdir; mevcut İnkılap tablolarındaki satırlar tekrar edilmez.
Her özellik değeri tablo içinde benzersizdir (iki doğru şık doğmaması için)."""
from kayit import Kayit
from sablonlar.tablo import T

KAYIT = Kayit("inkilap", "INK")
K = KAYIT
U1, U2, U3, U4 = ("1. Ünite: Atatürk ve Millî Mücadele'ye Hazırlık", "2. Ünite: Millî Mücadele ve TBMM", "3. Ünite: Atatürkçülük ve İnkılaplar",
                  "4. Ünite: Atatürk Dönemi İç ve Dış Politika")

T(K, "ataturk_donum", "dönüm noktası", "INK-K01", 12, U1, "Mustafa Kemal'in hayatındaki dönüm noktaları", ("ad", "aciklama"), [
    ("Anafartalar Kahramanı olarak anılması", "Çanakkale Savaşları'nda Anafartalar'da düşmanı durdurmasıyla"),
    ("Mirlivalığa (tuğgeneralliğe) yükselmesi", "1 Nisan 1916'da; bundan sonra 'paşa' olarak anıldı"),
    ("Askerlikten istifa etmesi", "Temmuz 1919'da Erzurum'da, Millî Mücadele'yi sivil olarak sürdürmek için"),
    ("TBMM Başkanlığına seçilmesi", "Nisan 1920'de Ankara'da Büyük Millet Meclisinin açılmasının ardından"),
    ("İlk cumhurbaşkanı seçilmesi", "29 Ekim 1923'te Cumhuriyetin ilanıyla birlikte"),
    ("Atatürk soyadının verilmesi", "24 Kasım 1934'te TBMM'nin çıkardığı özel kanunla"),
], {"aciklama": ("gerçekleştiği zaman ya da durum", "Zaman / durum", "{ad}: {deger}.")})

T(K, "basin_yayin", "yayın organı", "INK-K02", 12, U1, "Millî Mücadele döneminde basın", ("ad", "ozellik"), [
    ("İrade-i Milliye", "Sivas Kongresi sırasında Sivas'ta çıkarılan, Temsil Heyeti'nin yayın organı olan gazete"),
    ("Hâkimiyet-i Milliye", "10 Ocak 1920'de Mustafa Kemal'in yönlendirmesiyle Ankara'da yayımlanmaya başlayan gazete"),
    ("Anadolu Ajansı", "Nisan 1920'de Millî Mücadele'yi yurt içine ve dünyaya duyurmak için kurulan haber ajansı"),
    ("Açıksöz", "Kastamonu'da yayımlanarak Millî Mücadele'yi destekleyen gazete"),
    ("Yeni Gün", "Yunus Nadi'nin İstanbul'dan Ankara'ya taşıyarak Millî Mücadele'yi desteklediği gazete"),
    ("Peyam-ı Sabah", "Ali Kemal'in yazılarıyla Millî Mücadele'ye karşı yayın yapan İstanbul gazetesi"),
], {"ozellik": ("özelliği", "Özelliği", "{ad}: {deger}.")})

T(K, "anayasa_degisiklik", "anayasa ya da anayasa değişikliği", "INK-K05", 12, U3, "Anayasalar ve anayasa değişiklikleri", ("ad", "icerik"), [
    ("1921 Anayasası (Teşkilât-ı Esasiye Kanunu)", "Millî Mücadele sırasında kabul edilen ve millî egemenliği esas alan ilk anayasa"),
    ("1924 Anayasası", "Cumhuriyetin ilanından sonra kabul edilen, Cumhuriyet döneminin ilk anayasası"),
    ("1928 anayasa değişikliği", "'Devletin dini İslam'dır' ifadesinin anayasadan çıkarılması"),
    ("1934 anayasa değişikliği", "kadınlara milletvekili seçme ve seçilme hakkının tanınması"),
    ("1937 anayasa değişikliği", "altı ilkenin (Atatürk ilkelerinin) anayasaya girmesi"),
], {"icerik": ("getirdiği yenilik", "Getirdiği yenilik", "{ad}: {deger}.")})

T(K, "kalkinma_eser", "kalkınma hamlesi", "INK-K05", 12, U3, "Atatürk döneminde sanayi ve ulaşım hamleleri", ("ad", "ozellik"), [
    ("Alpullu Şeker Fabrikası", "1926'da açılan, Cumhuriyet'in ilk şeker fabrikası"),
    ("Ankara-Sivas demiryolu", "1930'da Sivas'a ulaşan ve 'demir ağlarla örme' politikasının simgesi olan hat"),
    ("Kayseri Bez Fabrikası", "Birinci Beş Yıllık Sanayi Planı kapsamında 1935'te açılan dokuma fabrikası"),
    ("Paşabahçe Şişe ve Cam Fabrikası", "İş Bankası öncülüğünde 1935'te kurulan cam fabrikası"),
    ("Nazilli Basma Fabrikası", "1937'de Atatürk'ün katıldığı törenle açılan basma (kumaş) fabrikası"),
    ("Karabük Demir-Çelik Fabrikası", "temeli 1937'de atılan, ağır sanayinin ilk büyük tesisi"),
], {"ozellik": ("özelliği", "Özelliği", "{ad}: {deger}.")})

T(K, "tarih_dil", "tarih ya da dil çalışması", "INK-K05", 12, U3, "Atatürk döneminde tarih ve dil çalışmaları", ("ad", "aciklama"), [
    ("Türk Tarih Tezi", "Türk tarihinin Osmanlı'dan ibaret olmadığını, köklerinin Orta Asya'ya uzandığını savunan görüş"),
    ("Güneş Dil Teorisi", "Türkçenin dünya dillerinin kaynağı olduğunu ileri süren dil kuramı"),
    ("Birinci Türk Tarih Kongresi", "1932'de Ankara'da toplanarak Türk Tarih Tezi'ni tartışan kongre"),
    ("Birinci Türk Dil Kurultayı", "1932'de İstanbul'da Dolmabahçe Sarayı'nda toplanan dil kurultayı"),
    ("Türk Tarihinin Ana Hatları", "1930'da Türk tarihini yeni bir bakışla anlatmak için hazırlanan eser"),
], {"aciklama": ("açıklaması", "Açıklaması", "{ad}: {deger}.")})

T(K, "tbmm_yonetim", "yönetim kavramı", "INK-K04", 12, U2, "TBMM'de hükûmet ve gruplar", ("ad", "aciklama"), [
    ("Meclis hükûmeti sistemi", "yasama ve yürütme yetkilerinin TBMM'de toplandığı yönetim biçimi"),
    ("İcra Vekilleri Heyeti", "Mayıs 1920'de TBMM'nin içinden seçilerek kurulan ilk hükûmet"),
    ("Birinci Grup", "TBMM'de Mustafa Kemal'in kurduğu Anadolu ve Rumeli Müdafaa-i Hukuk Grubu"),
    ("İkinci Grup", "TBMM'de Birinci Grup'a karşı oluşan muhalif milletvekilleri topluluğu"),
    ("Kabine sistemi", "Cumhuriyetin ilanıyla meclis hükûmeti yerine getirilen, başbakan ve bakanlar kurulundan oluşan sistem"),
], {"aciklama": ("açıklaması", "Açıklaması", "{ad}: {deger}.")})

T(K, "kuvayi_milliye_kisi", "Kuva-yi Milliye önderi", "INK-K01", 12, U2, "Bölgesel direnişin önderleri", ("ad", "katki"), [
    ("Şahin Bey", "Antep savunmasında Fransızlara karşı direnişin simgesi olan kahraman"),
    ("Demirci Mehmet Efe", "Aydın ve Denizli çevresinde Yunanlara karşı Kuva-yi Milliye birliklerini yöneten efe"),
    ("Kılıç Ali", "Antep ve Maraş bölgesinde Kuva-yi Milliye'yi örgütleyen komutan"),
    ("Ali Saip Bey", "Urfa'da Fransızlara karşı direnişi yöneten komutan"),
    ("Topal Osman Ağa", "Giresun gönüllü alayıyla Millî Mücadele'ye katılan komutan"),
], {"katki": ("katkısı", "Katkısı", "{ad}: {deger}.")})

T(K, "toplumsal_kanun", "kanun ya da düzenleme", "INK-K05", 12, U3, "Toplumsal alanda yapılan düzenlemelerin içeriği", ("ad", "icerik"), [
    ("Lâkap ve unvanların kaldırılması (1934)", "ağa, hacı, hafız, efendi, bey, paşa gibi unvan ve lâkapların kullanımının kaldırılması"),
    ("Bazı kisvelerin giyilemeyeceğine dair kanun (1934)", "din adamlarının dinî kıyafetle yalnızca ibadet yerlerinde bulunabilmesi"),
    ("Takrir-i Sükûn Kanunu (1925)", "Şeyh Sait İsyanı üzerine hükûmete olağanüstü yetkiler verilmesi"),
    ("Türk Medenî Kanunu'nun kabulü (1926)", "evlenme, boşanma ve mirasta kadın ile erkeğe eşit haklar tanınması"),
    ("Kadınlara muhtarlık seçimlerinde seçme ve seçilme hakkı (1933)", "kadınların köy muhtarlığı ve ihtiyar heyeti seçimlerine katılabilmesi"),
], {"icerik": ("içeriği", "İçeriği", "{ad}: {deger}.")})
