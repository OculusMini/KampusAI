"""Edebiyat I — doğrulanmış bilgi tabloları."""
from .edb import KAYIT as K
from .tablo import T

TN = ("tanımı", "Tanımı", "{ad}: {deger}.")
O = ("özelliği", "Özelliği", "{ad}: {deger}.")

T(K, "nazim_bicimi", "nazım biçimi", "9.3", 9, "Şiir", "Nazım biçimleri", ("ad", "tanim", "gelenek", "birim"), [
    ("Gazel", "aşk, şarap ve güzellik konularını işleyen, genellikle 5–15 beyitlik nazım biçimi", "Divan edebiyatı", "beyit"),
    ("Kaside", "din ve devlet büyüklerini övmek için yazılan, genellikle 33–99 beyitlik nazım biçimi", "Divan edebiyatı", "beyit"),
    ("Mesnevi", "her beyti kendi içinde uyaklı olan, uzun konuların anlatıldığı nazım biçimi", "Divan edebiyatı", "beyit"),
    ("Rubai", "felsefi düşüncelerin işlendiği, aruzun belirli kalıplarıyla yazılan tek dörtlük", "Divan edebiyatı", "dörtlük"),
    ("Tuyuğ", "aruzun fâilâtün fâilâtün fâilün kalıbıyla yazılan, Türklere özgü tek dörtlük", "Divan edebiyatı", "dörtlük"),
    ("Şarkı", "bestelenmek için yazılan, nakarat dizesi bulunan dörtlüklü nazım biçimi", "Divan edebiyatı", "dörtlük"),
    ("Terkib-i bent", "bentleri birbirine bağlayan vasıta beyitlerinin her bentte farklı olduğu nazım biçimi", "Divan edebiyatı", "bent"),
    ("Terci-i bent", "bentleri birbirine bağlayan vasıta beytinin her bentte aynen tekrarlandığı nazım biçimi", "Divan edebiyatı", "bent"),
    ("Koşma", "genellikle 11'li hece ölçüsüyle aşk ve doğa konularını işleyen âşık şiiri", "Halk edebiyatı (âşık tarzı)", "dörtlük"),
    ("Semai", "8'li hece ölçüsüyle söylenen ve kendine özgü bir ezgiyle okunan âşık şiiri", "Halk edebiyatı (âşık tarzı)", "dörtlük"),
    ("Varsağı", "8'li hece ölçüsüyle, \"bre\" ve \"hey\" gibi ünlemlerle yiğitçe söylenen âşık şiiri", "Halk edebiyatı (âşık tarzı)", "dörtlük"),
    ("Destan (nazım biçimi)", "savaş, kahramanlık ve toplumsal olayları anlatan uzun âşık şiiri", "Halk edebiyatı (âşık tarzı)", "dörtlük"),
    ("Mani", "genellikle 7 heceli, aaxa uyaklı tek dörtlükten oluşan anonim halk şiiri", "Halk edebiyatı (anonim)", "dörtlük"),
    ("Türkü", "belirli bir ezgiyle söylenen, bentler ve bağlamalardan oluşan anonim halk şiiri", "Halk edebiyatı (anonim)", "bent"),
    ("İlahi", "Allah sevgisini işleyen, tekkelerde bestelenerek okunan şiir", "Dinî-tasavvufi halk edebiyatı", "dörtlük"),
    ("Nefes", "Alevi-Bektaşi şairlerinin söylediği tasavvufi şiir", "Dinî-tasavvufi halk edebiyatı", "dörtlük"),
    ("Sone", "iki dörtlük ve iki üçlükten oluşan 14 dizelik nazım biçimi", "Batı kaynaklı", "iki dörtlük ve iki üçlük"),
    ("Triyole", "sekiz dizeden oluşan, bazı dizeleri belirli yerlerde tekrarlanan nazım biçimi", "Batı kaynaklı", None),
], {"tanim": TN, "gelenek": ("ait olduğu gelenek", "Ait olduğu gelenek", "{ad} şu geleneğe aittir: {deger}."),
    "birim": ("nazım birimi", "Nazım birimi", "{ad} için nazım birimi: {deger}.")}, sekil=False)

T(K, "siir_turu", "şiir türü", "9.3", 9, "Şiir", "Şiir türleri", ("ad", "tanim", "gelenek"), [
    ("Koçaklama", "savaş ve yiğitlik konularını coşkulu bir dille işleyen halk şiiri", "Halk edebiyatı"),
    ("Güzelleme", "sevgiliyi ya da doğayı öven lirik halk şiiri", "Halk edebiyatı"),
    ("Taşlama", "kişi ya da toplumdaki aksaklıkları eleştiren halk şiiri", "Halk edebiyatı"),
    ("Ağıt", "ölen birinin ardından duyulan acıyı anlatan halk şiiri", "Halk edebiyatı"),
    ("Tevhit", "Allah'ın birliğini anlatan Divan şiiri", "Divan edebiyatı"),
    ("Münacat", "Allah'a yalvarmak için yazılan Divan şiiri", "Divan edebiyatı"),
    ("Na't", "Hz. Muhammed'i övmek için yazılan Divan şiiri", "Divan edebiyatı"),
    ("Mersiye", "ölen birinin ardından yazılan Divan şiiri", "Divan edebiyatı"),
    ("Hicviye", "bir kişiyi ya da olayı yeren Divan şiiri", "Divan edebiyatı"),
    ("Lirik şiir", "duygu ve coşkuların yoğun biçimde dile getirildiği şiir", "Genel şiir türü"),
    ("Epik şiir", "kahramanlık olaylarını anlatan şiir", "Genel şiir türü"),
    ("Didaktik şiir", "bilgi ya da öğüt vermek amacıyla yazılan şiir", "Genel şiir türü"),
    ("Pastoral şiir", "doğa ve kır yaşamını konu alan şiir", "Genel şiir türü"),
    ("Satirik şiir", "kişi ya da toplumu iğneleyici bir dille eleştiren şiir", "Genel şiir türü"),
    ("Dramatik şiir", "sahnelenmek amacıyla yazılmış, tiyatroda kullanılan şiir", "Genel şiir türü"),
], {"tanim": TN, "gelenek": ("ait olduğu gelenek", "Ait olduğu gelenek", "{ad} şu geleneğe aittir: {deger}.")}, sekil=False)

T(K, "soz_sanati", "söz sanatı", "9.3", 9, "Şiir", "Söz sanatları", ("ad", "tanim", "ornek"), [
    ("Teşbih (benzetme)", "bir varlığı bir yönden daha güçlü başka bir varlığa benzetme", "Gözleri deniz gibi maviydi."),
    ("İstiare (eğretileme)", "benzetmenin temel öğelerinden yalnızca biriyle yapılan benzetme", "Bahçemizin gülü bu sabah okula gitti."),
    ("Teşhis (kişileştirme)", "insan dışındaki varlıklara insana özgü nitelikler verme", "Rüzgâr pencerenin önünde ağlıyordu."),
    ("İntak (konuşturma)", "insan dışındaki varlıkları konuşturma", None),
    ("Tezat (karşıtlık)", "karşıt kavram ya da düşünceleri bir arada kullanma", "Gece ağladım, gündüz güldüm."),
    ("Mübalağa (abartma)", "bir durumu olduğundan çok büyük ya da küçük gösterme", "Öyle bağırdı ki sesi yedi kat göğü aştı."),
    ("Tecahül-i arif (bilmezden gelme)", "bilinen bir şeyi bir nükte için bilmiyormuş gibi gösterme", None),
    ("Hüsn-i talil (güzel nedene bağlama)", "bir olayı gerçek nedeni dışında güzel bir nedene bağlama", None),
    ("Kinaye (değinmece)", "bir sözü hem gerçek hem mecaz anlamını düşündürecek biçimde kullanma", "Ocağı artık tütmüyor."),
    ("Telmih (hatırlatma)", "bilinen bir olaya, kişiye ya da hikâyeye gönderme yapma", None),
    ("Tekrir (yineleme)", "etkiyi artırmak için bir sözü tekrarlama", "Yürü, yürü, yürü de gör."),
    ("İstifham (soru sorma)", "cevap beklemeden duyguyu güçlendirmek için soru sorma", "Bu dertlerin sonu yok mu?"),
    ("Nida (seslenme)", "coşkuyla seslenerek duyguyu güçlendirme", "Ey gençler, geleceği sizler kuracaksınız!"),
    ("Tenasüp (uygunluk)", "aralarında ilgi bulunan kavramları bir arada kullanma", "Gül, sümbül ve lale bahçede açtı."),
    ("Cinas", "yazılışı ve okunuşu aynı, anlamı farklı sözcükleri bir arada kullanma", "Bir yaz geldi, defterime bir şiir yaz."),
    ("Mecaz-ı mürsel (ad aktarması)", "benzetme amacı gütmeden bir sözcüğü başka bir sözcük yerine kullanma", "Bütün salon ayağa kalkıp alkışladı."),
    ("Irsal-i mesel", "bir düşünceyi atasözü ya da özdeyişle destekleme", None),
    ("Leff ü neşr", "önce birkaç kavramı sıralayıp ardından bunlarla ilgili sözleri aynı ya da karışık sırayla söyleme", None),
], {"tanim": TN, "ornek": ("örneği", "Örneği", "{ad} için örnek: {deger}")}, sekil=False)

T(K, "metin_turu", "metin türü", "9.4", 9, "Metin Türleri", "Öğretici ve olay çevresinde oluşan metinler", ("ad", "tanim", "grup"), [
    ("Roman", "olayların geniş bir zaman ve mekânda, çok sayıda kişiyle anlatıldığı uzun anlatı", "Olay çevresinde oluşan"),
    ("Hikâye (öykü)", "bir olayın ya da durumun kısa olarak anlatıldığı anlatı", "Olay çevresinde oluşan"),
    ("Masal", "olağanüstü olay ve kişilerin yer aldığı, zamanı ve mekânı belirsiz anlatı", "Olay çevresinde oluşan"),
    ("Fabl", "hayvanların konuşturularak ders verildiği anlatı", "Olay çevresinde oluşan"),
    ("Efsane", "olağanüstü olayları anlatan ve halk arasında gerçek sanılan anlatı", "Olay çevresinde oluşan"),
    ("Deneme", "yazarın bir konudaki düşüncelerini kesin yargılara varmadan, kendi kendine konuşur gibi anlattığı yazı", "Öğretici (bilgilendirici)"),
    ("Makale", "bir düşünceyi kanıtlarla, nesnel ve ciddi bir dille savunan yazı", "Öğretici (bilgilendirici)"),
    ("Fıkra (köşe yazısı)", "gazete ve dergilerde güncel bir konuda kısa ve özlü görüş bildiren yazı", "Öğretici (bilgilendirici)"),
    ("Sohbet (söyleşi)", "bir konunun okurla konuşur gibi samimi bir dille anlatıldığı yazı", "Öğretici (bilgilendirici)"),
    ("Eleştiri", "bir eserin olumlu ve olumsuz yönlerini değerlendiren yazı", "Öğretici (bilgilendirici)"),
    ("Anı (hatıra)", "yazarın yaşadığı ya da tanık olduğu olayları sonradan anlattığı yazı", "Öğretici (bilgilendirici)"),
    ("Biyografi", "ünlü bir kişinin hayatının başka biri tarafından anlatıldığı yazı", "Öğretici (bilgilendirici)"),
    ("Günlük (günce)", "yazarın yaşadıklarını gün gün, tarih atarak yazdığı yazı", "Öğretici (bilgilendirici)"),
    ("Gezi yazısı", "görülen yerlerin izlenimlerle anlatıldığı yazı", "Öğretici (bilgilendirici)"),
    ("Mektup", "bir kişiye ya da kuruma duygu ve düşünceleri iletmek için yazılan yazı", "Öğretici (bilgilendirici)"),
    ("Söylev (nutuk)", "bir topluluğu etkilemek amacıyla yapılan coşkulu konuşma", "Öğretici (bilgilendirici)"),
    ("Röportaj", "bir kişiyle görüşülerek ya da bir yer incelenerek hazırlanan yazı", "Öğretici (bilgilendirici)"),
    ("Haber metni", "güncel bir olayı 5N1K sorularını yanıtlayarak nesnel biçimde aktaran metin", "Öğretici (bilgilendirici)"),
    ("Tiyatro", "sahnede canlandırılmak üzere yazılan eser", "Göstermeye bağlı"),
], {"tanim": TN, "grup": ("ait olduğu metin grubu", "Ait olduğu metin grubu", "{ad} şu gruptadır: {deger}.")})

T(K, "tiyatro", "tiyatro kavramı", "9.6", 9, "Tiyatro", "Tiyatro türleri ve geleneksel Türk tiyatrosu", ("ad", "tanim"), [
    ("Trajedi", "seçkin kişilerin acıklı olaylarını ağır bir dille anlatan tiyatro türü"),
    ("Komedi", "insan ve toplumdaki aksaklıkları güldürerek eleştiren tiyatro türü"),
    ("Dram", "trajedi ile komedinin özelliklerini birleştiren, hayatı olduğu gibi yansıtan tiyatro türü"),
    ("Monolog", "oyun kişisinin kendi kendine konuşması"),
    ("Perde", "tiyatro eserinin ana bölümlerinden her biri"),
    ("Dekor", "oyunun geçtiği yeri sahnede canlandıran düzenleme"),
    ("Suflör", "oyunculara unuttukları sözleri gizlice hatırlatan kişi"),
    ("Karagöz", "deriden yapılmış figürlerin perdeye yansıtılmasıyla oynanan gölge oyunu"),
    ("Ortaoyunu", "seyircilerin ortasında açık alanda oynanan, Kavuklu ile Pişekâr'ın baş kişi olduğu oyun"),
    ("Meddah", "tek bir anlatıcının taklitler yaparak hikâye anlattığı gösteri"),
    ("Köy seyirlik oyunları", "köylerde düğün ve bayramlarda oynanan doğaçlama oyunlar"),
    ("Kukla", "elle ya da iple oynatılan bebeklerle sergilenen oyun"),
], {"tanim": TN})

T(K, "bati_akim", "edebî akım", "11.1", 11, "Edebî Akımlar", "Batı edebiyatında akımlar", ("ad", "oz", "temsilci"), [
    ("Hümanizm", "insanı ve Antik Çağ kültürünü merkeze alan Rönesans dönemi akımı", "Erasmus, Petrarca"),
    ("Klasisizm", "akla ve sağduyuya önem veren, Antik Yunan ve Latin eserlerini örnek alan akım", "Molière, Racine"),
    ("Romantizm", "duygu ve hayal gücünü öne çıkaran, klasisizme tepki olarak doğan akım", "Victor Hugo, Lamartine"),
    ("Realizm", "gözleme dayanarak gerçeği nesnel biçimde yansıtmayı amaçlayan akım", "Balzac, Flaubert"),
    ("Natüralizm", "realizmi kalıtım ve çevre gibi bilimsel ilkelerle ileri götüren akım", "Émile Zola"),
    ("Parnasizm", "şiirde biçim güzelliğine ve nesnelliğe önem veren, \"sanat sanat içindir\" anlayışındaki akım", "Leconte de Lisle"),
    ("Sembolizm", "duyguları semboller ve müzikal bir dille, kapalı biçimde anlatan akım", "Verlaine, Mallarmé"),
    ("Fütürizm", "geleceğe, makineye ve hıza önem veren, geçmişi reddeden akım", "Marinetti"),
    ("Dadaizm", "mantık ve kuralları reddederek anlamsızlığı öne çıkaran akım", "Tristan Tzara"),
    ("Sürrealizm (gerçeküstücülük)", "bilinçaltını ve rüyaları ön plana çıkaran akım", "André Breton"),
    ("Egzistansiyalizm (varoluşçuluk)", "insanın varoluşunu ve özgürlüğünü konu edinen akım", "Jean-Paul Sartre, Albert Camus"),
], {"oz": O, "temsilci": ("temsilcisi", "Temsilcisi", "{ad} akımının temsilcileri: {deger}.")})

T(K, "klasik_eser", "eser", "9.5", 10, "İslamiyet Öncesi, Geçiş Dönemi ve Divan Edebiyatı", "Klasik Türk edebiyatının önemli eserleri", ("ad", "yazar", "tur"), [
    ("Kutadgu Bilig", "Yusuf Has Hacib", "siyasetname niteliğinde öğretici mesnevi"),
    ("Divanü Lügati't-Türk", "Kaşgarlı Mahmud", "Türkçe-Arapça sözlük"),
    ("Atabetü'l-Hakayık", "Edip Ahmet Yükneki", "ahlak konulu öğretici eser"),
    ("Divan-ı Hikmet", "Ahmet Yesevi", "tasavvufi hikmetler"),
    ("Leyla vü Mecnun", "Fuzuli", "aşk konulu mesnevi"),
    ("Şikâyetname", "Fuzuli", "mensur mektup"),
    ("Hüsn ü Aşk", "Şeyh Galip", "alegorik mesnevi"),
    ("Hayriyye", "Nabi", "oğluna öğüt veren mesnevi"),
    ("Siham-ı Kaza", "Nef'i", "hiciv şiirleri"),
    ("Vesiletü'n-Necat (Mevlid)", "Süleyman Çelebi", "Hz. Muhammed'in doğumunu anlatan mesnevi"),
    ("Seyahatname", "Evliya Çelebi", "gezi yazısı"),
    ("Keşfü'z-Zünun", "Kâtip Çelebi", "bibliyografya"),
    ("Muhakemetü'l-Lugateyn", "Ali Şir Nevai", "Türkçe ile Farsçayı karşılaştıran dil incelemesi"),
    ("Garibname", "Âşık Paşa", "Anadolu'da Türkçe yazılmış ilk büyük tasavvufi mesnevi"),
    ("Tazarruname", "Sinan Paşa", "mensur dinî-tasavvufi eser"),
    ("Risaletü'n-Nushiyye", "Yunus Emre", "nefsin kötü huylarını anlatan ahlaki-tasavvufi mesnevi"),
    ("İskendername", "Ahmedi", "İskender'in hayatını anlatan mesnevi"),
], {"yazar": ("yazarı", "Yazarı", "{ad} adlı eserin yazarı: {deger}."), "tur": ("türü", "Türü", "{ad} adlı eserin türü: {deger}.")}, sekil=True)

T(K, "klasik_sair", "şair", "9.5", 10, "Divan ve Halk Edebiyatı", "Klasik ve halk edebiyatının önemli şairleri", ("ad", "oz", "gelenek"), [
    ("Fuzuli", "aşkı ve ıstırabı derin bir lirizmle işleyen, Leyla vü Mecnun'un şairi", "Divan edebiyatı"),
    ("Baki", "\"sultanüşşuara\" olarak anılan, Kanuni için yazdığı mersiyesiyle tanınan şair", "Divan edebiyatı"),
    ("Nef'i", "kaside ve hiciv türlerinin en güçlü temsilcisi", "Divan edebiyatı"),
    ("Nedim", "Lale Devri'nin şairi; şiirde mahallîleşme akımının öncüsü", "Divan edebiyatı"),
    ("Şeyh Galip", "Sebk-i Hindî üslubunun son büyük temsilcisi", "Divan edebiyatı"),
    ("Nabi", "hikemî (öğretici) şiirin en önemli temsilcisi", "Divan edebiyatı"),
    ("Karacaoğlan", "aşk ve doğa konulu koşmalarıyla tanınan âşık", "Halk edebiyatı (âşık tarzı)"),
    ("Köroğlu", "Bolu Beyi'ne başkaldırısıyla bilinen, yiğitlik şiirlerinin ustası âşık", "Halk edebiyatı (âşık tarzı)"),
    ("Dadaloğlu", "Türkmen boylarının sesi olan, koçaklamalarıyla tanınan âşık", "Halk edebiyatı (âşık tarzı)"),
    ("Seyrani", "taşlamalarıyla tanınan âşık", "Halk edebiyatı (âşık tarzı)"),
    ("Âşık Veysel", "Cumhuriyet döneminde yaşamış, sade diliyle tanınan halk ozanı", "Halk edebiyatı (âşık tarzı)"),
    ("Yunus Emre", "tasavvufi düşünceleri sade bir Türkçeyle dile getiren şair", "Dinî-tasavvufi halk edebiyatı"),
    ("Pir Sultan Abdal", "Alevi-Bektaşi geleneğinin önemli ozanı", "Dinî-tasavvufi halk edebiyatı"),
    ("Kaygusuz Abdal", "mizahi bir dille tasavvufi düşünceleri işleyen şair", "Dinî-tasavvufi halk edebiyatı"),
], {"oz": O, "gelenek": ("ait olduğu gelenek", "Ait olduğu gelenek", "{ad} şu geleneğe aittir: {deger}.")}, sekil=False)

T(K, "ilk_donem", "eser veya ürün", "9.5", 10, "İslamiyet Öncesi ve Geçiş Dönemi", "İslamiyet öncesi ve geçiş dönemi Türk edebiyatı", ("ad", "oz"), [
    ("Sagu", "yuğ törenlerinde ölen kişi için söylenen ağıt"),
    ("Koşuk", "sığır törenlerinde söylenen doğa, aşk ve savaş konulu şiir"),
    ("Sav", "atasözünün İslamiyet öncesindeki karşılığı olan özlü söz"),
    ("Göktürk (Orhun) Yazıtları", "Türklerin kendi alfabeleriyle yazılmış bilinen ilk yazılı belgeleri"),
    ("Kutadgu Bilig", "İslami dönemin ilk yazılı eseri; Yusuf Has Hacib'in siyasetnamesi"),
    ("Dede Korkut Hikâyeleri", "Oğuzların yaşayışını anlatan anonim hikâyeler"),
    ("Oğuz Kağan Destanı", "Hun Türklerine ait, Oğuz Kağan'ın kahramanlıklarını anlatan destan"),
    ("Ergenekon Destanı", "Göktürklerin dağlarla çevrili bir yerden demir dağı eriterek çıkışını anlatan destan"),
    ("Manas Destanı", "Kırgız Türklerinin en uzun destanı"),
], {"oz": O}, sekil=False)

T(K, "ses_olayi", "ses olayı", "9.2", 9, "Dil Bilgisi", "Ses bilgisi ve ses olayları", ("ad", "tanim", "ornek"), [
    ("Ünlü düşmesi", "ünlüyle başlayan bir ek alan bazı sözcüklerde ikinci hecedeki dar ünlünün düşmesi", "ağız → ağzı"),
    ("Ünlü daralması", "a, e ile biten fiillere -yor eki gelince bu ünlülerin ı, i, u, ü'ye dönüşmesi", "başla- → başlıyor"),
    ("Ünsüz yumuşaması", "p, ç, t, k ile biten sözcüklere ünlüyle başlayan ek gelince bu ünsüzlerin b, c, d, ğ olması", "kitap → kitabı"),
    ("Ünsüz benzeşmesi (sertleşme)", "sert ünsüzle biten sözcüklere c, d, g ile başlayan ek gelince bu ünsüzlerin ç, t, k olması", "sokak + da → sokakta"),
    ("Ünsüz türemesi", "bazı sözcüklere ek getirildiğinde son ünsüzün ikizleşmesi", "his → hissetmek"),
    ("Kaynaştırma", "ünlüyle biten sözcüğe ünlüyle başlayan ek gelince araya y, ş, s, n ünsüzlerinin girmesi", "kapı + ı → kapıyı"),
    ("Ünlü türemesi", "bazı sözcüklerde ek alınca araya bir ünlünün girmesi", "dar → daracık"),
    ("Ünsüz düşmesi", "bazı sözcüklerde ek alınca bir ünsüzün düşmesi", "küçük → küçücük"),
    ("Ulama", "ünsüzle biten sözcüğün son ünsüzünün, ünlüyle başlayan sonraki sözcüğe bağlanarak okunması", "akşam oldu → ak-şa-mol-du"),
], {"tanim": TN, "ornek": ("örneği", "Örneği", "{ad} için örnek: {deger}.")}, sekil=False)

T(K, "sozcuk_turu", "sözcük türü", "9.2", 10, "Dil Bilgisi", "Sözcük türleri", ("ad", "tanim"), [
    ("İsim (ad)", "varlıkları, kavramları karşılayan sözcük"),
    ("Sıfat (ön ad)", "isimleri niteleyen ya da belirten sözcük"),
    ("Zamir (adıl)", "isimlerin yerini tutan sözcük"),
    ("Zarf (belirteç)", "fiilleri, sıfatları ya da başka zarfları niteleyen sözcük"),
    ("Edat (ilgeç)", "tek başına anlamı olmayan, cümlede başka sözcüklerle anlam ilgisi kuran sözcük"),
    ("Bağlaç", "sözcükleri ya da cümleleri birbirine bağlayan sözcük"),
    ("Ünlem", "sevinç, korku, şaşkınlık gibi duyguları ya da seslenmeyi anlatan sözcük"),
    ("Fiil (eylem)", "iş, oluş ya da durum bildiren sözcük"),
], {"tanim": TN}, sekil=False)

T(K, "es_anlam", "sözcük", "9.2", 9, "Dil Bilgisi", "Sözcükte anlam: eş anlamlılık", ("ad", "es"), [
    ("Kırmızı", "al"), ("Siyah", "kara"), ("Beyaz", "ak"), ("Yanıt", "cevap"), ("Okul", "mektep"), ("Öğrenci", "talebe"), ("Ülke", "memleket"),
    ("Sınav", "imtihan"), ("Doğa", "tabiat"), ("Yaşlı", "ihtiyar"), ("Ödev", "vazife"), ("Uzak", "ırak"), ("Yoksul", "fakir"), ("Zengin", "varsıl"),
    ("Savaş", "harp"), ("Barış", "sulh"), ("Sözcük", "kelime"), ("Kent", "şehir"), ("Konuk", "misafir"), ("Neden", "sebep"), ("Yıl", "sene"),
    ("Kanıt", "delil"), ("Örnek", "misal"), ("Özgür", "hür"),
], {"es": ("eş anlamlısı", "Eş anlamlısı", "{ad} sözcüğünün eş anlamlısı: {deger}.")}, sekil=False)

T(K, "zit_anlam", "sözcük", "9.2", 9, "Dil Bilgisi", "Sözcükte anlam: zıt anlamlılık", ("ad", "zit"), [
    ("Uzun", "kısa"), ("Sıcak", "soğuk"), ("Genç", "yaşlı"), ("Zengin", "yoksul"), ("Ağır", "hafif"), ("Kolay", "zor"), ("Erken", "geç"), ("Dar", "geniş"),
    ("Derin", "sığ"), ("İleri", "geri"), ("Doğru", "yanlış"), ("Cesur", "korkak"), ("Cömert", "cimri"), ("Kalın", "ince"), ("Islak", "kuru"), ("Aydınlık", "karanlık"),
    ("Tatlı", "acı"), ("Yüksek", "alçak"), ("Gelmek", "gitmek"), ("Almak", "vermek"), ("Açmak", "kapamak"), ("Gülmek", "ağlamak"),
], {"zit": ("zıt anlamlısı", "Zıt anlamlısı", "{ad} sözcüğünün zıt anlamlısı: {deger}.")}, sekil=False)

T(K, "deyim", "deyim", "9.2", 9, "Dil Bilgisi", "Deyimler ve anlamları", ("ad", "anlam"), [
    ("Ağzı kulaklarına varmak", "çok sevinmek"),
    ("Burnu havada olmak", "kendini beğenmiş olmak"),
    ("Gözden düşmek", "değerini, itibarını yitirmek"),
    ("Kulak asmamak", "söyleneni önemsememek"),
    ("Etekleri tutuşmak", "çok telaşlanmak"),
    ("Dili tutulmak", "şaşkınlıktan konuşamaz olmak"),
    ("Pabucu dama atılmak", "gözden düşüp yerini başkasına bırakmak"),
    ("Kılı kırk yarmak", "çok titiz davranmak"),
    ("Göz yummak", "bilerek görmezden gelmek"),
    ("Ayağını denk almak", "dikkatli ve tedbirli davranmak"),
    ("Eli açık olmak", "cömert olmak"),
    ("Pireyi deve yapmak", "küçük bir şeyi çok büyütmek"),
    ("Yüreği ağzına gelmek", "çok korkmak"),
    ("Gözü tutmak", "beğenmek"),
    ("Ağzı sıkı olmak", "sır saklayabilmek"),
    ("Dilinde tüy bitmek", "aynı şeyi söylemekten yorulmak"),
    ("Kulağına küpe olmak", "bir olaydan ders almak"),
], {"anlam": ("anlamı", "Anlamı", "\"{ad}\" deyiminin anlamı: {deger}.")}, sekil=False)

T(K, "atasozu", "atasözü", "9.2", 9, "Dil Bilgisi", "Atasözleri ve anlamları", ("ad", "anlam"), [
    ("Damlaya damlaya göl olur", "küçük birikimler zamanla büyük sonuçlar doğurur"),
    ("Sakla samanı, gelir zamanı", "değersiz görünen şeyler bir gün işe yarayabilir"),
    ("Ayağını yorganına göre uzat", "harcamalarını gelirine göre ayarla"),
    ("Bir elin nesi var, iki elin sesi var", "iş birliğiyle daha çok başarı elde edilir"),
    ("Komşu komşunun külüne muhtaçtır", "insanlar küçük şeyler için bile birbirine ihtiyaç duyar"),
    ("Söz gümüşse sükût altındır", "bazı durumlarda susmak konuşmaktan daha değerlidir"),
    ("Üzüm üzüme baka baka kararır", "insanlar birlikte oldukları kişilerden etkilenir"),
    ("İşleyen demir ışıldar", "çalışan kişi gelişir ve değer kazanır"),
    ("Acele işe şeytan karışır", "aceleyle yapılan işte hata olur"),
    ("Ağaç yaşken eğilir", "eğitim küçük yaşta daha kolay verilir"),
    ("Dost kara günde belli olur", "gerçek dost zor zamanda yardıma gelir"),
    ("Sabreden derviş muradına ermiş", "sabırlı olan sonunda amacına ulaşır"),
    ("Bin bilsen de bir bilene danış", "çok bilsen de bilen birine danışmak gerekir"),
    ("Görünen köy kılavuz istemez", "apaçık bir durum için kanıt aramaya gerek yoktur"),
], {"anlam": ("anlamı", "Anlamı", "\"{ad}\" atasözünün anlamı: {deger}.")}, sekil=False)

T(K, "yabanci_karsilik", "yabancı sözcük", "9.2", 9, "Dil Bilgisi", "Yabancı sözcüklerin Türkçe karşılıkları", ("ad", "tr"), [
    ("E-mail", "e-posta"), ("Online", "çevrim içi"), ("Offline", "çevrim dışı"), ("Feedback", "geri bildirim"), ("Software", "yazılım"), ("Hardware", "donanım"),
    ("Printer", "yazıcı"), ("Server", "sunucu"), ("Workshop", "çalıştay"), ("Link", "bağlantı"), ("Mouse", "fare"), ("Password", "parola"), ("Laptop", "dizüstü bilgisayar"),
    ("Smartphone", "akıllı telefon"), ("Selfie", "özçekim"), ("Hashtag", "etiket"),
], {"tr": ("Türkçe karşılığı", "Türkçe karşılığı", "\"{ad}\" sözcüğünün Türkçe karşılığı: {deger}.")}, sekil=False)

T(K, "cumle_ogesi", "cümle öğesi", "9.2", 10, "Dil Bilgisi", "Cümlenin öğeleri", ("ad", "tanim"), [
    ("Yüklem", "cümlede iş, oluş, hareket ya da yargı bildiren temel öğe"),
    ("Özne", "yüklemin bildirdiği işi yapan ya da yargının ilgili olduğu öğe"),
    ("Nesne", "öznenin yaptığı işten doğrudan etkilenen öğe"),
    ("Dolaylı tümleç (yer tamlayıcısı)", "yüklemin yönelme, bulunma ya da ayrılma bildiren tamlayıcısı"),
    ("Zarf tümleci", "yüklemi zaman, yer-yön, durum ya da miktar bakımından tamamlayan öğe"),
], {"tanim": TN}, sekil=False)

T(K, "cumle_turu", "cümle türü", "9.2", 10, "Dil Bilgisi", "Cümle türleri", ("ad", "tanim"), [
    ("Basit cümle", "tek yüklemi bulunan cümle"),
    ("Birleşik cümle", "bir temel cümle ile en az bir yan cümlecikten oluşan cümle"),
    ("Sıralı cümle", "virgül ya da noktalı virgülle sıralanan bağımsız cümlelerden oluşan cümle"),
    ("Bağlı cümle", "bağlaçlarla birbirine bağlanan bağımsız cümlelerden oluşan cümle"),
    ("İsim cümlesi", "yüklemi isim soylu bir sözcük olan cümle"),
    ("Fiil cümlesi", "yüklemi çekimli bir fiil olan cümle"),
    ("Kurallı (düz) cümle", "yüklemi sonda bulunan cümle"),
    ("Devrik cümle", "yüklemi sonda bulunmayan cümle"),
    ("Eksiltili cümle", "yüklemi söylenmeyip okura bırakılan cümle"),
], {"tanim": TN}, sekil=False)

T(K, "anlatim", "anlatım biçimi veya düşünceyi geliştirme yolu", "9.4", 9, "Metin Türleri", "Anlatım biçimleri ve düşünceyi geliştirme yolları", ("ad", "tanim"), [
    ("Öyküleyici anlatım", "olayların bir zaman akışı içinde anlatılması"),
    ("Betimleyici anlatım", "bir varlığın ayırt edici özelliklerinin sözcüklerle resmedilmesi"),
    ("Açıklayıcı anlatım", "bir konuda bilgi vermek amacıyla yapılan anlatım"),
    ("Tartışmacı anlatım", "bir düşünceyi savunup karşıt düşünceyi çürütmeye çalışan anlatım"),
    ("Tanımlama", "bir kavramın ne olduğunu açıklama"),
    ("Örneklendirme", "bir düşünceyi somut örneklerle açıklama"),
    ("Karşılaştırma", "iki ya da daha çok varlık arasındaki benzerlik ve farklılıkları ortaya koyma"),
    ("Tanık gösterme", "bir düşünceyi alanında yetkin birinin sözüyle destekleme"),
    ("Sayısal verilerden yararlanma", "bir düşünceyi istatistik ve rakamlarla destekleme"),
], {"tanim": TN}, sekil=False)

T(K, "divan_terim", "şiir terimi", "9.3", 9, "Şiir", "Divan ve halk şiiri terimleri", ("ad", "tanim"), [
    ("Beyit", "Divan şiirinde iki dizeden oluşan nazım birimi"),
    ("Matla", "gazel ve kasidenin ilk beyti"),
    ("Makta", "gazel ve kasidenin, şairin mahlasının geçtiği son beyti"),
    ("Mahlas", "şairin şiirlerinde kullandığı takma ad"),
    ("Beytü'l-gazel", "gazelin en güzel beyti"),
    ("Redif", "dize sonlarında uyaktan sonra tekrarlanan aynı görevdeki ek ya da sözcükler"),
    ("Aruz ölçüsü", "hecelerin uzunluk ve kısalığına dayanan ölçü"),
    ("Hece ölçüsü", "dizelerdeki hece sayısının eşitliğine dayanan ölçü"),
    ("Nazire", "bir şairin şiirine aynı ölçü ve uyakla yazılan benzer şiir"),
    ("Tezkire", "şairlerin hayatını ve şiirlerinden örnekleri veren eser"),
    ("Divan", "bir şairin şiirlerini belirli bir düzene göre topladığı kitap"),
    ("Tapşırma", "halk şiirinde âşığın adını son dörtlükte söylemesi"),
    ("Atışma", "iki âşığın saz eşliğinde karşılıklı söyleştiği şiir"),
    ("Lebdeğmez", "dudakların birbirine değmediği seslerle söylenen şiir"),
], {"tanim": TN}, sekil=False)

T(K, "halk_gelenek", "kavram", "9.5", 10, "İslamiyet Öncesi ve Halk Edebiyatı", "Sözlü gelenek ve halk anlatıları", ("ad", "tanim"), [
    ("Ozan", "İslamiyet öncesinde kopuz eşliğinde şiir söyleyen sanatçı"),
    ("Kopuz", "ozanların çaldığı telli çalgı"),
    ("Sığır", "İslamiyet öncesinde düzenlenen av töreni"),
    ("Şölen", "İslamiyet öncesinde düzenlenen ziyafet töreni"),
    ("Yuğ", "İslamiyet öncesinde ölen kişi için düzenlenen yas töreni"),
    ("Halk hikâyesi", "âşıkların anlattığı, nazım ve nesrin karışık kullanıldığı anlatı"),
    ("Mit", "tanrıları ve doğaüstü varlıkları konu alan anlatı"),
    ("Bilmece", "bir nesneyi dolaylı biçimde tanıtıp onu buldurmaya dayanan söz oyunu"),
    ("Tekerleme", "masalların başında ya da sonunda söylenen ritimli, uyaklı söz"),
    ("Halk fıkrası", "kısa, güldürürken düşündüren anonim anlatı"),
], {"tanim": TN}, sekil=False)

T(K, "anlati_unsuru", "anlatı kavramı", "9.4", 9, "Hikâye", "Anlatı unsurları ve bakış açıları", ("ad", "tanim"), [
    ("Kahraman bakış açısı", "olayları yaşayan kişinin birinci ağızdan anlatması"),
    ("Gözlemci bakış açısı", "anlatıcının gördüklerini yorum katmadan aktarması"),
    ("İlahi (hâkim) bakış açısı", "kişilerin iç dünyası dahil her şeyi bilen anlatıcının anlatımı"),
    ("Olay örgüsü", "olayların neden-sonuç ilişkisi içindeki dizilişi"),
    ("Tema", "eserde işlenen ana duygu ya da düşünce"),
    ("Çatışma", "kişiler ya da kişi ile çevre arasındaki karşıtlık"),
    ("Serim", "kişilerin ve mekânın tanıtıldığı giriş bölümü"),
    ("Düğüm", "olayların geliştiği ve merakın arttığı bölüm"),
    ("Çözüm", "olayların sonuca bağlandığı bölüm"),
], {"tanim": TN}, sekil=False)

T(K, "noktalama", "noktalama işareti", "9.2", 9, "Dil Bilgisi", "Noktalama işaretleri", ("ad", "gorev"), [
    ("Nokta", "tamamlanmış cümlelerin sonuna konur"),
    ("Virgül", "birbiri ardınca sıralanan eş görevli sözcükleri ayırır"),
    ("Noktalı virgül", "virgülle ayrılmış tür ve takımları birbirinden ayırır"),
    ("İki nokta", "kendisinden sonra açıklama ya da örnek verilecek cümlenin sonuna konur"),
    ("Üç nokta", "tamamlanmamış cümlelerin sonuna konur"),
    ("Soru işareti", "soru bildiren cümle ya da sözlerin sonuna konur"),
    ("Ünlem işareti", "sevinç, korku, şaşkınlık gibi duygu bildiren cümlelerin sonuna konur"),
    ("Tırnak işareti", "başkasından olduğu gibi aktarılan sözleri içine alır"),
    ("Kesme işareti", "özel adlara getirilen çekim eklerini ayırır"),
    ("Kısa çizgi", "satır sonunda bölünen sözcüklerin bölündüğünü gösterir"),
    ("Yay ayraç (parantez)", "cümledeki açıklama niteliğindeki sözleri içine alır"),
    ("Eğik çizgi", "dizeler yan yana yazıldığında aralarına konur"),
], {"gorev": ("görevi", "Görevi", "{ad}: {deger}.")}, sekil=False)

T(K, "yazim_kurali", "yazım konusu", "9.2", 9, "Dil Bilgisi", "Yazım kuralları", ("ad", "kural"), [
    ("Bağlaç olan de/da", "ayrı yazılır ve kendinden önceki sözcüğe göre de ya da da biçimini alır"),
    ("Bağlaç olan ki", "ayrı yazılır; belki, oysaki, sanki gibi kalıplaşmış sözcüklerde bitişiktir"),
    ("Soru eki mı/mi", "ayrı yazılır; kendisinden sonra gelen ekler soru ekine bitişik yazılır (geliyor musun)"),
    ("Sayılar", "harfle yazılırken her sayı ayrı yazılır (on beş, yüz yirmi)"),
    ("Pekiştirmeli sözcükler", "bitişik yazılır (masmavi, sapasağlam)"),
    ("Ses olayına uğrayan etmek ve olmak birleşimleri", "bitişik yazılır (hissetmek, kaybolmak)"),
    ("Ses olayına uğramayan etmek ve olmak birleşimleri", "ayrı yazılır (yardım etmek, mutlu olmak)"),
    ("Kurum adlarına gelen ekler", "kesme işaretiyle ayrılmaz (Türk Dil Kurumuna)"),
], {"kural": ("yazım kuralı", "Yazım kuralı", "{ad}: {deger}.")}, sekil=False)
