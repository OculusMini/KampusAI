"""Adım 9 (Coğrafya) — 120K için yazılmış yeni Maarif bilgi tabloları: ovalar ve iller, toprak türleri, harita türleri, iklim ölçüm
araçları ve yağış türleri, göç türleri, doğal afetler, ekonomik faaliyet sektörleri, sanayi ve enerji tesisleri, ülkeler ve dünya
rekorları. Ders kitabı düzeyindeki yerleşik bilgilerdir."""
from kayit import Kayit
from sablonlar.tablo import T

KAYIT = Kayit("cografya", "COG")
K = KAYIT
U1, U2, U3, U4 = "1. Ünite: Doğal Sistemler", "2. Ünite: Beşerî Sistemler", "3. Ünite: Ekonomik Faaliyetler", "4. Ünite: Küresel Ortam ve Çevre"
BL = ("bulunduğu coğrafi bölge", "Bulunduğu bölge", "{ad}: {deger}.")

T(K, "ova_bolge", "ova", "COG-C04", 10, U1, "Türkiye'nin ovaları", ("ad", "bolge"), [
    ("Çukurova", "Akdeniz Bölgesi"), ("Silifke Ovası", "Akdeniz Bölgesi"), ("Amik Ovası", "Akdeniz Bölgesi"),
    ("Bafra Ovası", "Karadeniz Bölgesi"), ("Çarşamba Ovası", "Karadeniz Bölgesi"), ("Büyük Menderes Ovası", "Ege Bölgesi"),
    ("Gediz Ovası", "Ege Bölgesi"), ("Bakırçay Ovası", "Ege Bölgesi"), ("Konya Ovası", "İç Anadolu Bölgesi"),
    ("Eskişehir Ovası", "İç Anadolu Bölgesi"), ("Muş Ovası", "Doğu Anadolu Bölgesi"), ("Erzurum Ovası", "Doğu Anadolu Bölgesi"),
    ("Iğdır Ovası", "Doğu Anadolu Bölgesi"), ("Harran Ovası", "Güneydoğu Anadolu Bölgesi"), ("Ergene Ovası", "Marmara Bölgesi"),
    ("Bursa Ovası", "Marmara Bölgesi"),
], {"bolge": BL})

T(K, "il_bolge", "il", "COG-C08", 9, U2, "İllerin bulunduğu coğrafi bölgeler", ("ad", "bolge"), [
    ("Trabzon", "Karadeniz Bölgesi"), ("Rize", "Karadeniz Bölgesi"), ("Samsun", "Karadeniz Bölgesi"), ("Sinop", "Karadeniz Bölgesi"),
    ("Zonguldak", "Karadeniz Bölgesi"), ("Konya", "İç Anadolu Bölgesi"), ("Kayseri", "İç Anadolu Bölgesi"), ("Eskişehir", "İç Anadolu Bölgesi"),
    ("Sivas", "İç Anadolu Bölgesi"), ("Erzurum", "Doğu Anadolu Bölgesi"), ("Van", "Doğu Anadolu Bölgesi"), ("Malatya", "Doğu Anadolu Bölgesi"),
    ("Kars", "Doğu Anadolu Bölgesi"), ("Gaziantep", "Güneydoğu Anadolu Bölgesi"), ("Şanlıurfa", "Güneydoğu Anadolu Bölgesi"),
    ("Diyarbakır", "Güneydoğu Anadolu Bölgesi"), ("Mardin", "Güneydoğu Anadolu Bölgesi"), ("İzmir", "Ege Bölgesi"), ("Manisa", "Ege Bölgesi"),
    ("Aydın", "Ege Bölgesi"), ("Denizli", "Ege Bölgesi"), ("Antalya", "Akdeniz Bölgesi"), ("Mersin", "Akdeniz Bölgesi"), ("Adana", "Akdeniz Bölgesi"),
    ("Hatay", "Akdeniz Bölgesi"), ("Bursa", "Marmara Bölgesi"), ("Tekirdağ", "Marmara Bölgesi"), ("Edirne", "Marmara Bölgesi"), ("Kocaeli", "Marmara Bölgesi"),
], {"bolge": BL})

T(K, "toprak_tur", "toprak türü", "COG-C06", 10, U1, "Toprak türleri", ("ad", "ozellik"), [
    ("Laterit", "Ekvatoral bölgede yoğun yağışla yıkanmış, demir ve alüminyumca zengin kırmızı toprak"),
    ("Terra rossa", "Akdeniz ikliminde kalker üzerinde oluşan kırmızı renkli toprak"),
    ("Çernozyom", "bozkırlarda oluşan, organik maddece zengin ve çok verimli kara toprak"),
    ("Podzol", "iğne yapraklı ormanlar altında oluşan, yıkanmış ve ağarmış toprak"),
    ("Tundra toprağı", "kutup çevresinde yılın çoğunda donmuş kalan bataklık toprak"),
    ("Kahverengi orman toprağı", "yaprak döken ormanların altında oluşan humuslu toprak"),
    ("Alüvyal toprak", "akarsuların taşıyıp biriktirdiği verimli taşınmış toprak"),
    ("Kolüvyal toprak", "yamaç eteklerinde yer çekimiyle birikmiş taşınmış toprak"),
    ("Lös", "rüzgârın taşıyıp biriktirdiği ince taneli taşınmış toprak"),
    ("Moren", "buzulların taşıyıp biriktirdiği taşınmış toprak"),
    ("Rendzina", "nemli ılıman bölgelerde kalkerli ana kaya üzerinde oluşan toprak"),
], {"ozellik": ("özelliği", "Özelliği", "{ad}: {deger}.")})

T(K, "harita_tur", "harita kavramı", "COG-C01", 9, U1, "Harita türleri ve yükselti gösterme yöntemleri", ("ad", "tanim"), [
    ("Kroki", "ölçeksiz, kabataslak çizilen basit çizim"),
    ("Plan", "çok büyük ölçekli, küçük alanları ayrıntılı gösteren çizim"),
    ("Fiziki harita", "yer şekillerini ve yükseltiyi renklerle gösteren harita"),
    ("Siyasi harita", "ülke ve il sınırlarını gösteren harita"),
    ("Tematik (özel amaçlı) harita", "nüfus, iklim veya tarım gibi tek bir konuyu gösteren harita"),
    ("Topoğrafya haritası", "yer şekillerini eş yükselti eğrileriyle ayrıntılı gösteren büyük ölçekli harita"),
    ("Renklendirme yöntemi", "yükselti basamaklarının farklı renklerle gösterilmesi"),
    ("Gölgelendirme yöntemi", "eğimli yamaçların gölgeli tonlarla gösterilmesi"),
    ("Kabartma harita", "yer şekillerinin üç boyutlu olarak gösterildiği harita"),
    ("Profil", "bir hat boyunca yeryüzünün yükselti değişiminin kesit olarak çizilmesi"),
], {"tanim": ("tanımı", "Tanımı", "{ad}: {deger}.")})

T(K, "iklim_alet", "ölçüm aracı", "COG-C03", 9, U1, "İklim elemanlarını ölçen araçlar", ("ad", "olcer"), [
    ("Termometre", "sıcaklık"), ("Barometre", "atmosfer basıncı"), ("Anemometre", "rüzgâr hızı"), ("Rüzgârgülü", "rüzgâr yönü"),
    ("Higrometre", "nem"), ("Plüviyometre", "yağış miktarı"), ("Heliyograf", "güneşlenme süresi"), ("Termograf", "sıcaklığın sürekli kaydı"),
], {"olcer": ("ölçtüğü iklim elemanı", "Ölçtüğü iklim elemanı", "{ad}: {deger}.")})

T(K, "yagis_tur", "yağış türü", "COG-C03", 9, U1, "Yağış türleri ve oluşumu", ("ad", "olusum", "ornek"), [
    ("Konveksiyonel yağış", "ısınan havanın dikine yükselip soğumasıyla oluşan yağış", "Ekvator'da her gün öğleden sonra görülen sağanaklar"),
    ("Orografik (yamaç) yağış", "nemli havanın dağ yamacı boyunca yükselip soğumasıyla oluşan yağış", "Karadeniz kıyılarındaki bol yağış"),
    ("Cephesel yağış", "sıcak ve soğuk hava kütlelerinin karşılaşmasıyla oluşan yağış", "Akdeniz ikliminde kış yağışları"),
    ("Kırkikindi yağışı", "ilkbahar sonunda karasal ısınmayla oluşan konveksiyonel sağanak", "İç Anadolu'da mayıs-haziran sağanakları"),
    ("Dolu", "kümülonimbüs bulutlarında buz tanelerinin büyüyerek düşmesi", "yaz başı ani fırtınalarda tarım zararı"),
    ("Kırağı", "soğuk gecelerde su buharının toprak ve bitki üzerinde donarak birikmesi", "ilkbahar sabahlarında meyve ağaçlarına zarar"),
], {"olusum": ("oluşumu", "Oluşumu", "{ad}: {deger}."), "ornek": ("örneği", "Örneği", "{ad}: {deger}.")}, capraz=True)

T(K, "goc_tur", "göç türü", "COG-C07", 10, U2, "Göç türleri", ("ad", "tanim", "ornek"), [
    ("İç göç", "ülke sınırları içinde bir yerden başka bir yere yapılan göç", "kırsaldan büyük kentlere göç"),
    ("Dış göç", "ülke sınırları dışına yapılan göç", "1960'larda Almanya'ya işçi göçü"),
    ("Beyin göçü", "nitelikli ve eğitimli kişilerin başka ülkelere göçü", "bilim insanlarının yurt dışına gitmesi"),
    ("Mevsimlik göç", "belli mevsimlerde çalışmak için yapılan geçici göç", "tarım işçilerinin pamuk ve fındık hasadına gitmesi"),
    ("Zorunlu göç", "savaş, afet ya da baraj inşası gibi nedenlerle istem dışı yapılan göç", "savaştan kaçan sığınmacılar"),
    ("Nüfus mübadelesi", "iki ülke arasında anlaşmayla karşılıklı nüfus değişimi", "1923 Türk-Yunan nüfus mübadelesi"),
    ("Tersine göç", "kentten kırsala ya da göç edilen yerden geri dönüş", "emeklilikte köye dönüş"),
], {"tanim": ("tanımı", "Tanımı", "{ad}: {deger}."), "ornek": ("örneği", "Örneği", "{ad}: {deger}.")}, capraz=True)

T(K, "afet_tur", "doğal afet", "COG-C11", 11, U4, "Türkiye'de doğal afetler", ("ad", "neden", "yer"), [
    ("Deprem", "fay hatları boyunca biriken enerjinin aniden boşalması", "Kuzey Anadolu Fay Hattı çevresi"),
    ("Heyelan", "eğimli ve killi yamaçlarda bol yağışla toprağın kayması", "Doğu Karadeniz yamaçları"),
    ("Çığ", "eğimli ve karlı yamaçlarda kar kütlesinin kayması", "Doğu Anadolu'nun dağlık kesimleri"),
    ("Sel", "kısa sürede düşen sağanak yağışın yatağa sığmaması", "Batı ve Doğu Karadeniz vadileri"),
    ("Kuraklık", "uzun süre yağışın normalin altında kalması", "İç Anadolu ve Güneydoğu Anadolu"),
    ("Orman yangını", "sıcak ve kurak yaz mevsiminde kolay tutuşan bitki örtüsü", "Akdeniz ve Ege kıyıları"),
    ("Erozyon", "bitki örtüsünün zayıf olduğu eğimli alanlarda toprağın taşınması", "İç Anadolu'nun bitki örtüsü zayıf eğimli alanları"),
], {"neden": ("başlıca nedeni", "Başlıca nedeni", "{ad}: {deger}."), "yer": ("Türkiye'de sık görüldüğü yer", "Sık görüldüğü yer", "{ad}: {deger}.")}, capraz=True)

T(K, "ekonomik_faaliyet", "ekonomik faaliyet", "COG-C09", 11, U3, "Ekonomik faaliyetlerin sektörleri", ("ad", "sektor"), [
    ("Tarım", "birincil (temel) ekonomik faaliyet"), ("Hayvancılık", "birincil (temel) ekonomik faaliyet"),
    ("Madencilik", "birincil (temel) ekonomik faaliyet"), ("Balıkçılık", "birincil (temel) ekonomik faaliyet"),
    ("Ormancılık", "birincil (temel) ekonomik faaliyet"), ("Sanayi (imalat)", "ikincil ekonomik faaliyet"),
    ("Enerji üretimi", "ikincil ekonomik faaliyet"), ("Ticaret", "üçüncül (hizmet) ekonomik faaliyet"),
    ("Turizm", "üçüncül (hizmet) ekonomik faaliyet"), ("Ulaşım", "üçüncül (hizmet) ekonomik faaliyet"),
    ("Bilgi teknolojileri ve araştırma", "dördüncül ekonomik faaliyet"), ("Üst düzey yönetim ve karar alma", "beşincil ekonomik faaliyet"),
], {"sektor": ("ait olduğu sektör", "Ait olduğu sektör", "{ad}: {deger}.")})

T(K, "sanayi_yer", "sanayi kolu", "COG-C09", 11, U3, "Türkiye'de sanayi kollarının başlıca merkezleri", ("ad", "yer"), [
    ("Demir-çelik", "Karabük, Ereğli ve İskenderun"), ("Çay işleme", "Rize ve çevresi"), ("Otomotiv", "Bursa ve Kocaeli"),
    ("Petrol rafinerisi", "İzmit, Batman, Kırıkkale ve Aliağa"), ("Fındık işleme", "Ordu ve Giresun"),
    ("Halı ve kilim", "Uşak, Isparta ve Kayseri"), ("Lületaşı işleme", "Eskişehir"), ("Şeker", "şeker pancarı tarımının yaygın olduğu İç Anadolu ve Trakya"),
], {"yer": ("başlıca merkezi", "Başlıca merkezi", "{ad}: {deger}.")})

T(K, "enerji_kaynak", "enerji tesisi ya da kaynağı", "COG-C09", 11, U3, "Türkiye'de enerji kaynakları", ("ad", "tur", "yer"), [
    ("Jeotermal santral", "yenilenebilir", "Denizli Sarayköy (Kızıldere) ve Aydın"),
    ("Rüzgâr santrali", "yenilenebilir", "Çanakkale, İzmir ve Balıkesir kıyıları"),
    ("Güneş enerjisi santrali", "yenilenebilir", "Konya Karapınar"),
    ("Hidroelektrik santrali", "yenilenebilir", "Fırat üzerindeki Atatürk Barajı"),
    ("Linyitle çalışan termik santral", "yenilenemez", "Kahramanmaraş Afşin-Elbistan"),
    ("Nükleer santral", "yenilenemez", "Mersin Akkuyu"),
    ("Taş kömürü", "yenilenemez", "Zonguldak"),
    ("Petrol üretimi", "yenilenemez", "Batman ve Adıyaman"),
], {"tur": ("kaynak türü", "Kaynak türü", "{ad}: {deger}."), "yer": ("Türkiye'deki örnek yeri", "Örnek yeri", "{ad}: {deger}.")})

T(K, "ulke_kita", "ülke", "COG-C10", 11, U4, "Dünya ülkeleri, kıtaları ve başkentleri", ("ad", "kita", "baskent"), [
    ("Fransa", "Avrupa", "Paris"), ("Almanya", "Avrupa", "Berlin"), ("İtalya", "Avrupa", "Roma"), ("İspanya", "Avrupa", "Madrid"),
    ("Mısır", "Afrika", "Kahire"), ("Nijerya", "Afrika", "Abuja"), ("Kenya", "Afrika", "Nairobi"), ("Brezilya", "Güney Amerika", "Brasília"),
    ("Arjantin", "Güney Amerika", "Buenos Aires"), ("Kanada", "Kuzey Amerika", "Ottawa"), ("Amerika Birleşik Devletleri", "Kuzey Amerika", "Washington"),
    ("Meksika", "Kuzey Amerika", "Meksiko"), ("Japonya", "Asya", "Tokyo"), ("Çin", "Asya", "Pekin"), ("Hindistan", "Asya", "Yeni Delhi"),
    ("Avustralya", "Okyanusya", "Kanberra"), ("Yeni Zelanda", "Okyanusya", "Wellington"), ("Güney Afrika", "Afrika", "Pretorya"),
], {"kita": ("bulunduğu kıta", "Bulunduğu kıta", "{ad}: {deger}."), "baskent": ("başkenti", "Başkenti", "{ad}: {deger}.")})

T(K, "dunya_rekor", "coğrafi unsur", "COG-C10", 11, U4, "Dünyanın en'leri", ("ad", "ozellik", "kita"), [
    ("Everest Dağı", "dünyanın en yüksek dağı", "Asya"), ("Nil Nehri", "dünyanın en uzun nehirlerinden biri", "Afrika"),
    ("Amazon Nehri", "en fazla su taşıyan nehir", "Güney Amerika"), ("Baykal Gölü", "dünyanın en derin gölü", "Asya"),
    ("Hazar Denizi", "yüzölçümü en büyük göl", "Asya-Avrupa"), ("Sahra Çölü", "en büyük sıcak çöl", "Afrika"),
    ("Grönland", "dünyanın en büyük adası", "Kuzey Amerika"), ("Mariana Çukuru", "okyanuslardaki en derin nokta", "Batı Pasifik, Mariana Adaları yakını"),
    ("Pasifik Okyanusu", "en büyük okyanus", "Asya, Amerika ve Okyanusya arasında"), ("Antarktika", "en soğuk kıta", "Güney Kutbu"),
], {"ozellik": ("öne çıkan özelliği", "Öne çıkan özelliği", "{ad}: {deger}."), "kita": ("bulunduğu yer", "Bulunduğu yer", "{ad}: {deger}.")})

T(K, "dag_bolge", "dağ", "COG-C04", 10, U1, "Türkiye'nin dağlarının bulunduğu bölgeler", ("ad", "bolge"), [
    ("Kaçkar Dağları", "Karadeniz Bölgesi"), ("Köroğlu Dağları", "Karadeniz Bölgesi"), ("Ilgaz Dağları", "Karadeniz Bölgesi"),
    ("Bolkar Dağları", "Akdeniz Bölgesi"), ("Aladağlar", "Akdeniz Bölgesi"), ("Erciyes Dağı", "İç Anadolu Bölgesi"),
    ("Hasan Dağı", "İç Anadolu Bölgesi"), ("Ağrı Dağı", "Doğu Anadolu Bölgesi"), ("Süphan Dağı", "Doğu Anadolu Bölgesi"),
    ("Palandöken Dağları", "Doğu Anadolu Bölgesi"), ("Uludağ", "Marmara Bölgesi"), ("Yıldız (Istranca) Dağları", "Marmara Bölgesi"),
    ("Spil Dağı", "Ege Bölgesi"), ("Bozdağlar", "Ege Bölgesi"), ("Karacadağ", "Güneydoğu Anadolu Bölgesi"),
], {"bolge": BL})

T(K, "milli_park", "millî park", "COG-C08", 10, U2, "Türkiye'nin millî parkları", ("ad", "il"), [
    ("Yozgat Çamlığı Millî Parkı", "Yozgat"), ("Köprülü Kanyon Millî Parkı", "Antalya"), ("Kaçkar Dağları Millî Parkı", "Rize"),
    ("Nemrut Dağı Millî Parkı", "Adıyaman"), ("Göreme Tarihî Millî Parkı", "Nevşehir"), ("Uludağ Millî Parkı", "Bursa"),
    ("Ağrı Dağı Millî Parkı", "Ağrı"), ("Kuşcenneti Millî Parkı", "Balıkesir"), ("Dilek Yarımadası-Büyük Menderes Deltası Millî Parkı", "Aydın"),
    ("Boğazköy-Alacahöyük Millî Parkı", "Çorum"), ("Spil Dağı Millî Parkı", "Manisa"), ("Altındere Vadisi Millî Parkı", "Trabzon"),
], {"il": ("bulunduğu il", "Bulunduğu il", "{ad}: {deger}.")})
