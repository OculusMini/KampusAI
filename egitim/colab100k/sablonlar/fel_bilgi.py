"""Felsefe — doğrulanmış bilgi tabloları."""
from .fel import KAYIT as K
from .tablo import T

TN = ("tanımı", "Tanımı", "{ad}: {deger}.")
GR = ("temel görüşü", "Temel görüşü", "{ad}: {deger}.")
TM = ("temsilcisi", "Temsilcisi", "{ad} görüşünün temsilcisi: {deger}.")

T(K, "filozof", "filozof", "11.1", 11, "Felsefe Tarihi", "Filozofların temel görüşleri", ("ad", "gorus", "cag"), [
    ("Thales", "varlığın ana maddesi (arkhe) sudur", "İlk Çağ"),
    ("Anaksimandros", "arkhe sınırsız ve belirsiz olan apeirondur", "İlk Çağ"),
    ("Anaksimenes", "arkhe havadır", "İlk Çağ"),
    ("Herakleitos", "her şey sürekli değişir; değişimin ardındaki düzen logostur", "İlk Çağ"),
    ("Parmenides", "değişim bir yanılsamadır; varlık bir ve değişmezdir", "İlk Çağ"),
    ("Pisagor", "evrenin temel ilkesi sayıdır", "İlk Çağ"),
    ("Empedokles", "varlık toprak, su, hava ve ateşten oluşur", "İlk Çağ"),
    ("Demokritos", "varlık bölünemez atomlardan oluşur", "İlk Çağ"),
    ("Protagoras", "insan her şeyin ölçüsüdür", "İlk Çağ"),
    ("Sokrates", "erdem bilgidir; kimse bilerek kötülük yapmaz", "İlk Çağ"),
    ("Platon", "gerçek varlık idealar dünyasındadır", "İlk Çağ"),
    ("Aristoteles", "mutluluğa erdemli etkinlik ve orta yol ile ulaşılır", "İlk Çağ"),
    ("Epikuros", "mutluluğun yolu ölçülü hazdır", "İlk Çağ"),
    ("Pyrrhon", "kesin bilgiye ulaşılamaz; yargıdan kaçınmak gerekir", "İlk Çağ"),
    ("Augustinus", "gerçek bilgiye Tanrı'nın aydınlatmasıyla ulaşılır", "Orta Çağ"),
    ("Thomas Aquinas", "akıl ile inanç birbiriyle çelişmez", "Orta Çağ"),
    ("Farabi", "erdemli toplumu bilge bir yöneticinin yönetmesi gerekir", "Orta Çağ"),
    ("İbn Sina", "varlık, zorunlu varlık ve mümkün varlık olarak ikiye ayrılır", "Orta Çağ"),
    ("Gazali", "kesin bilgiye sezgi (keşif) yoluyla ulaşılır", "Orta Çağ"),
    ("İbn Rüşd", "felsefe ile din aynı hakikati farklı yollarla dile getirir", "Orta Çağ"),
    ("Francis Bacon", "bilgi güçtür; doğaya ilişkin bilgiye tümevarımla ulaşılır", "15.–17. yüzyıl"),
    ("René Descartes", "doğru bilgiye yöntemli şüphe ve akıl yoluyla ulaşılır", "15.–17. yüzyıl"),
    ("Spinoza", "Tanrı ile doğa aynı tek tözdür", "15.–17. yüzyıl"),
    ("Thomas Hobbes", "insan doğası gereği bencildir; düzen için güçlü bir devlet gerekir", "15.–17. yüzyıl"),
    ("John Locke", "zihin doğuşta boş bir levhadır; bilgi deneyimle kazanılır", "15.–17. yüzyıl"),
    ("Leibniz", "evren monad adı verilen tözlerden oluşur", "15.–17. yüzyıl"),
    ("David Hume", "bilginin kaynağı izlenimlerdir; nedensellik alışkanlıktan doğar", "18.–19. yüzyıl"),
    ("Immanuel Kant", "bilgi akıl ile deneyimin birlikte çalışmasıyla oluşur", "18.–19. yüzyıl"),
    ("Hegel", "gerçeklik diyalektik bir süreçle gelişen tindir", "18.–19. yüzyıl"),
    ("Auguste Comte", "tek geçerli bilgi olgulara dayanan pozitif bilgidir", "18.–19. yüzyıl"),
    ("Karl Marx", "tarihi belirleyen maddi üretim ilişkileri ve sınıf çatışmasıdır", "18.–19. yüzyıl"),
    ("John Stuart Mill", "en çok kişiye en çok mutluluğu sağlayan eylem doğrudur", "18.–19. yüzyıl"),
    ("Friedrich Nietzsche", "geleneksel ahlak değerleri yeniden değerlendirilmelidir", "18.–19. yüzyıl"),
    ("Søren Kierkegaard", "birey varoluşunu kendi seçimi ve inancıyla anlamlandırır", "18.–19. yüzyıl"),
    ("Henri Bergson", "gerçek bilgiye sezgiyle ulaşılır", "20. yüzyıl"),
    ("Edmund Husserl", "özün bilgisine fenomenolojik yöntemle ulaşılır", "20. yüzyıl"),
    ("Jean-Paul Sartre", "insan önce vardır, sonra seçimleriyle kendini oluşturur", "20. yüzyıl"),
    ("Karl Popper", "bilimsel kuramlar yanlışlanabilir olmalıdır", "20. yüzyıl"),
    ("Thomas Kuhn", "bilim paradigma değişimleriyle devrimci biçimde ilerler", "20. yüzyıl"),
    ("Ludwig Wittgenstein", "felsefi sorunların çoğu dilin yanlış kullanımından doğar", "20. yüzyıl"),
], {"gorus": GR, "cag": ("yaşadığı dönem", "Yaşadığı dönem", "{ad} şu dönemin filozofudur: {deger}.")})

T(K, "fel_eser", "eser", "11.1", 11, "Felsefe Tarihi", "Felsefe tarihinin önemli eserleri", ("ad", "yazar"), [
    ("Devlet", "Platon"), ("Nikomakhos'a Etik", "Aristoteles"), ("Yöntem Üzerine Konuşma", "René Descartes"), ("Saf Aklın Eleştirisi", "Immanuel Kant"),
    ("İnsan Anlığı Üzerine Bir Deneme", "John Locke"), ("Leviathan", "Thomas Hobbes"), ("Toplum Sözleşmesi", "Jean-Jacques Rousseau"), ("Kanunların Ruhu", "Montesquieu"),
    ("Hükümdar", "Niccolò Machiavelli"), ("Ütopya", "Thomas More"), ("El-Medinetü'l-Fazıla", "Farabi"), ("Tehâfütü'l-Felâsife", "Gazali"),
    ("Tehâfütü't-Tehâfüt", "İbn Rüşd"), ("Mukaddime", "İbn Haldun"), ("Böyle Buyurdu Zerdüşt", "Friedrich Nietzsche"), ("Varlık ve Hiçlik", "Jean-Paul Sartre"),
    ("Varlık ve Zaman", "Martin Heidegger"), ("Bilimsel Devrimlerin Yapısı", "Thomas Kuhn"), ("Kapital", "Karl Marx"), ("Tinin Fenomenolojisi", "Hegel"),
    ("Novum Organum", "Francis Bacon"), ("Etika", "Spinoza"), ("Monadoloji", "Leibniz"), ("İtiraflar", "Augustinus"), ("Kitâbü'ş-Şifâ", "İbn Sina"),
    ("Güneş Ülkesi", "Tommaso Campanella"), ("Özgürlük Üzerine", "John Stuart Mill"),
], {"yazar": ("yazarı", "Yazarı", "{ad} adlı eserin yazarı: {deger}.")})

T(K, "fel_dal", "felsefe dalı", "10.2", 10, "Felsefeyle Tanışma", "Felsefenin alanları ve temel soruları", ("ad", "soru", "konu"), [
    ("Bilgi felsefesi (epistemoloji)", "\"Bilginin kaynağı nedir?\"", "bilginin kaynağını, imkânını ve sınırlarını inceler"),
    ("Varlık felsefesi (ontoloji)", "\"Varlık var mıdır, varsa nedir?\"", "varlığın ne olduğunu ve niteliğini inceler"),
    ("Ahlak felsefesi (etik)", "\"Evrensel bir ahlak yasası var mıdır?\"", "iyi, kötü, ödev ve sorumluluk kavramlarını inceler"),
    ("Sanat felsefesi (estetik)", "\"Sanat eserinin değeri nereden gelir?\"", "güzelliği ve sanat eserini inceler"),
    ("Siyaset felsefesi", "\"İdeal devlet düzeni nasıl olmalıdır?\"", "iktidar, devlet ve yönetim biçimlerini inceler"),
    ("Din felsefesi", "\"Tanrı'nın varlığı akılla kanıtlanabilir mi?\"", "dinî inançları akıl yoluyla inceler"),
    ("Bilim felsefesi", "\"Bilimsel bilginin değeri nedir?\"", "bilimsel bilginin yöntemini ve değerini inceler"),
    ("Mantık", "\"Doğru düşünmenin kuralları nelerdir?\"", "akıl yürütmenin geçerlilik kurallarını inceler"),
    ("Zihin felsefesi", "\"Zihin ile beden arasında nasıl bir ilişki vardır?\"", "zihnin doğasını ve bedenle ilişkisini inceler"),
], {"soru": ("temel sorusu", "Temel sorusu", "{ad} şu soruyu sorar: {deger}"), "konu": ("inceleme alanı", "İnceleme alanı", "{ad}: {deger}.")}, sekil=False)

T(K, "bilgi_akim", "bilgi felsefesi akımı", "10.3", 10, "Bilgi Felsefesi", "Doğru bilginin imkânı ve kaynağına ilişkin yaklaşımlar", ("ad", "gorus", "temsilci"), [
    ("Rasyonalizm (akılcılık)", "doğru bilginin kaynağı akıldır", "René Descartes, Leibniz"),
    ("Empirizm (deneycilik)", "bilginin kaynağı deneyimdir", "John Locke, David Hume"),
    ("Kritisizm (eleştiricilik)", "bilgi akıl ve deneyimin birlikte çalışmasıyla oluşur", "Immanuel Kant"),
    ("Septisizm (şüphecilik)", "kesin bilgiye ulaşmak mümkün değildir", "Pyrrhon"),
    ("Pozitivizm (olguculuk)", "tek geçerli bilgi gözlem ve deneye dayanan olgu bilgisidir", "Auguste Comte"),
    ("Pragmatizm (faydacılık)", "bilginin doğruluğu pratik yararıyla ölçülür", "William James, John Dewey"),
    ("Entüisyonizm (sezgicilik)", "gerçek bilgiye sezgiyle ulaşılır", "Henri Bergson, Gazali"),
    ("Fenomenoloji", "özün bilgisine olguların arı biçimde incelenmesiyle ulaşılır", "Edmund Husserl"),
    ("Analitik felsefe", "felsefenin görevi dili mantıksal olarak çözümlemektir", "Bertrand Russell, Ludwig Wittgenstein"),
], {"gorus": GR, "temsilci": TM})

T(K, "varlik_gorus", "varlık görüşü", "10.4", 10, "Varlık Felsefesi", "Varlığın niteliğine ilişkin görüşler", ("ad", "gorus", "temsilci"), [
    ("İdealizm", "varlığın özü düşünce ya da idedir", "Platon, Hegel"),
    ("Materyalizm", "varlığın özü maddedir", "Demokritos, Karl Marx"),
    ("Düalizm", "varlık madde ve düşünce olmak üzere iki ayrı tözden oluşur", "René Descartes"),
    ("Realizm (gerçekçilik)", "varlık insan bilincinden bağımsız olarak vardır", "Aristoteles"),
    ("Nihilizm (hiççilik)", "varlık yoktur; olsa bile bilinemez", "Gorgias"),
    ("Oluş felsefesi", "varlık sürekli bir değişim ve oluş içindedir", "Herakleitos"),
], {"gorus": GR, "temsilci": TM}, sekil=False)

T(K, "ahlak_gorus", "ahlak görüşü", "10.5", 10, "Ahlak Felsefesi", "Ahlaki eylemin amacına ilişkin görüşler", ("ad", "gorus", "temsilci"), [
    ("Hedonizm (hazcılık)", "iyi olan hazdır; ahlaki eylemin amacı haz elde etmektir", "Aristippos, Epikuros"),
    ("Utilitarizm (faydacılık)", "iyi olan en çok kişiye en çok faydayı sağlayandır", "Jeremy Bentham, John Stuart Mill"),
    ("Ödev ahlakı", "ahlaki eylem yalnızca ödev bilinciyle yapılan eylemdir", "Immanuel Kant"),
    ("Egoizm (bencillik)", "insan doğası gereği kendi çıkarını gözetir", "Thomas Hobbes"),
    ("Erdem etiği", "iyi yaşam erdemli eylemlerle ulaşılan mutluluktur", "Aristoteles"),
    ("Varoluşçu ahlak", "insan özgür seçimleriyle kendi değerlerini yaratır", "Jean-Paul Sartre"),
    ("Anarşizm", "devlet ve otorite bireyin özgürlüğünü engeller", "Mihail Bakunin"),
    ("Nihilizm (ahlakta)", "geleneksel ahlak değerlerinin tümü sorgulanmalıdır", "Friedrich Nietzsche"),
], {"gorus": GR, "temsilci": TM})

T(K, "siyaset", "düşünür", "10.6", 10, "Siyaset Felsefesi", "İdeal devlet ve iktidarın kaynağı", ("ad", "gorus"), [
    ("Jean-Jacques Rousseau", "toplum sözleşmesi ve genel irade"), ("Montesquieu", "kuvvetler ayrılığı"), ("Thomas Hobbes", "mutlak egemen güçlü devlet"),
    ("John Locke", "doğal haklar ve sınırlı yönetim"), ("Platon", "filozof yöneticilerin yönettiği ideal devlet"), ("Farabi", "erdemli şehir"),
    ("Niccolò Machiavelli", "devletin bekası için hükümdarın her yolu kullanabilmesi"), ("Karl Marx", "sınıfsız toplum"),
    ("Thomas More", "ortak mülkiyete dayanan ideal ada devleti"), ("İbn Haldun", "asabiyet kavramıyla devletlerin yükselişi ve çöküşü"),
], {"gorus": ("öne çıkan görüşü", "Öne çıkan görüşü", "{ad}: {deger}.")}, sekil=False)

T(K, "din_fel", "din felsefesi görüşü", "10.7", 10, "Din Felsefesi", "Tanrı'nın varlığına ilişkin görüşler", ("ad", "gorus"), [
    ("Teizm", "Tanrı evreni yaratmış ve yönetmeye devam etmektedir"),
    ("Deizm", "Tanrı evreni yaratmış ancak işleyişine karışmaz"),
    ("Panteizm", "Tanrı ile evren özdeştir"),
    ("Ateizm", "Tanrı'nın varlığını kabul etmez"),
    ("Agnostisizm", "Tanrı'nın var olup olmadığının bilinemeyeceğini savunur"),
    ("Fideizm (imancılık)", "dinî inançların akılla değil imanla kabul edileceğini savunur"),
], {"gorus": GR}, sekil=False)

T(K, "bilim_fel", "bilim felsefesi görüşü", "10.8", 10, "Bilim Felsefesi", "Bilimin doğası ve yöntemine ilişkin görüşler", ("ad", "gorus"), [
    ("Viyana Çevresi", "anlamlı önermeler deneyimle doğrulanabilir olmalıdır"),
    ("Karl Popper", "bir kuramın bilimselliği yanlışlanabilir olmasına bağlıdır"),
    ("Thomas Kuhn", "bilim olağan dönemler ve paradigma değişimleriyle ilerler"),
    ("Imre Lakatos", "bilim, sert çekirdeği koruyan araştırma programlarıyla ilerler"),
    ("Paul Feyerabend", "bilimde tek ve evrensel bir yöntem yoktur"),
    ("Francis Bacon", "bilimsel bilgiye gözlem ve tümevarımla ulaşılır"),
], {"gorus": GR}, sekil=False)

T(K, "sanat_fel", "sanat felsefesi görüşü", "10.9", 10, "Sanat Felsefesi", "Sanatın ne olduğuna ilişkin yaklaşımlar", ("ad", "gorus"), [
    ("Taklit kuramı", "sanat doğanın taklididir"),
    ("Yaratma kuramı", "sanat sanatçının deha ve yaratıcılığının ürünüdür"),
    ("Oyun kuramı", "sanat, insanın özgürce yaptığı amaçsız bir oyundur"),
    ("Sezgi kuramı", "sanat sanatçının sezgilerinin dışavurumudur"),
    ("İletişim kuramı", "sanat, sanatçının duygularını başkalarına aktarmasıdır"),
], {"gorus": GR}, sekil=False)

T(K, "bilgi_kavram", "bilgi kavramı", "10.3", 10, "Bilgi Felsefesi", "Bilgi felsefesinin temel kavramları", ("ad", "tanim"), [
    ("Doxa (sanı)", "kesinlik taşımayan, görüşe dayalı bilgi"),
    ("Episteme", "kesin ve doğru bilgi"),
    ("Apriori bilgi", "deneyimden önce gelen, akla dayanan bilgi"),
    ("Aposteriori bilgi", "deneyimden sonra gelen, deneyime dayanan bilgi"),
    ("Süje (özne)", "bilme etkinliğini gerçekleştiren varlık"),
    ("Obje (nesne)", "bilinen ya da bilinmek istenen şey"),
    ("Doğruluk", "düşünce ile nesnesinin birbirine uygunluğu"),
    ("Gerçeklik", "zihnin dışında var olan şeylerin durumu"),
    ("Kesinlik", "bilginin hiçbir şüpheye yer bırakmaması"),
], {"tanim": TN}, sekil=False)

T(K, "varlik_kavram", "varlık kavramı", "10.4", 10, "Varlık Felsefesi", "Varlık felsefesinin temel kavramları", ("ad", "tanim"), [
    ("Arkhe", "her şeyin kendisinden meydana geldiği ilk madde ya da ilke"),
    ("Töz", "var olmak için başka bir şeye ihtiyaç duymayan varlık"),
    ("Logos", "evrendeki değişime yön veren evrensel akıl ve düzen"),
    ("Apeiron", "sınırsız ve belirsiz olan ilk madde"),
    ("İdea", "Platon'a göre değişmeyen, gerçek ve mükemmel öz"),
    ("Monad", "Leibniz'e göre evreni oluşturan bölünmez, ruhsal birim"),
    ("Fenomen", "duyularla algılanan, görünen şey"),
    ("Numen", "Kant'a göre bilinemeyen, kendinde şey"),
    ("Oluş", "varlığın sürekli değişim içinde olması"),
], {"tanim": TN}, sekil=False)

T(K, "ahlak_kavram", "ahlak kavramı", "10.5", 10, "Ahlak Felsefesi", "Ahlak felsefesinin temel kavramları", ("ad", "tanim"), [
    ("Erdem", "iyiyi yapmayı alışkanlık hâline getirmiş olma"),
    ("Vicdan", "insanın kendi davranışlarını değerlendiren iç sesi"),
    ("Ödev", "ahlak yasasına saygıdan dolayı yapılması gereken eylem"),
    ("Sorumluluk", "kişinin kendi eylemlerinin sonuçlarını üstlenmesi"),
    ("Özgürlük", "insanın kendi iradesiyle seçim yapabilmesi"),
    ("Ahlak yasası", "eylemlerin ahlaki değerini belirleyen evrensel ilke"),
    ("Değer", "bir şeyin önemini ve kıymetini belirleyen ölçü"),
    ("İyi", "ahlaki bakımdan yapılması gereken, olumlu olan"),
], {"tanim": TN}, sekil=False)

T(K, "mantik_kavram", "mantık kavramı", "11.2", 11, "Mantık", "Klasik mantığın temel kavramları", ("ad", "tanim"), [
    ("Kavram", "nesnelerin zihindeki soyut tasarımı"),
    ("Terim", "bir kavramın dille ifade edilmiş biçimi"),
    ("Önerme", "doğru ya da yanlış olabilen, yargı bildiren cümle"),
    ("Tümdengelim", "genel bir yargıdan özel bir sonuca ulaşan akıl yürütme"),
    ("Tümevarım", "tek tek olgulardan genel bir sonuca ulaşan akıl yürütme"),
    ("Analoji", "iki şey arasındaki benzerliğe dayanarak sonuç çıkaran akıl yürütme"),
    ("Kıyas", "iki öncülden zorunlu bir sonuç çıkaran tümdengelimsel akıl yürütme"),
    ("Öncül", "akıl yürütmede sonucu desteklemek için kullanılan önerme"),
    ("Geçerlilik", "sonucun öncüllerden zorunlu olarak çıkması"),
    ("Safsata", "doğru görünen ancak hatalı olan akıl yürütme"),
    ("Paradoks", "birbiriyle çelişen ama ayrı ayrı doğru görünen sonuçlara götüren akıl yürütme"),
], {"tanim": TN}, sekil=False)

T(K, "fel_genel", "kavram", "10.1", 10, "Felsefeyle Tanışma", "Felsefenin anlamı ve felsefi düşüncenin özellikleri", ("ad", "tanim"), [
    ("Felsefe", "kelime anlamıyla bilgelik sevgisi"),
    ("Argüman", "bir iddiayı gerekçelerle destekleme"),
    ("Akıl", "düşünme, kavrama ve yargıda bulunma yetisi"),
    ("Sezgi", "aracısız ve doğrudan kavrayış"),
    ("Şüphe", "bir yargının doğruluğundan emin olmama durumu"),
    ("Hakikat", "doğru bilginin konusu olan gerçek"),
    ("Dogma", "sorgulanmadan doğru kabul edilen düşünce"),
    ("Eleştirel düşünme", "bilgi ve iddiaları gerekçeleriyle sorgulama"),
], {"tanim": TN}, sekil=False)

T(K, "bilgi_turu", "bilgi türü", "10.1", 10, "Felsefeyle Tanışma", "Bilgi türleri ve felsefi bilginin özellikleri", ("ad", "oz"), [
    ("Gündelik bilgi", "deneme yanılma ve yaşantıyla kazanılan, yöntemsiz bilgi"),
    ("Bilimsel bilgi", "gözlem ve deneye dayanan, nesnel ve sınanabilir bilgi"),
    ("Felsefi bilgi", "akla dayanan, eleştirel ve sistemli bilgi"),
    ("Dinî bilgi", "vahye ve inanca dayanan bilgi"),
    ("Sanat bilgisi", "sezgi ve duyguya dayanan öznel bilgi"),
    ("Teknik bilgi", "insan ihtiyaçlarını karşılamaya yönelik alet ve yöntem bilgisi"),
], {"oz": ("özelliği", "Özelliği", "{ad}: {deger}.")}, sekil=False)

T(K, "donem", "felsefe dönemi", "11.1", 11, "Felsefe Tarihi", "Felsefe tarihinin dönemleri", ("ad", "oz"), [
    ("İlk Çağ felsefesi", "evrenin ana maddesi (arkhe) sorusuyla başlayan felsefe"),
    ("Orta Çağ felsefesi", "din ile felsefeyi uzlaştırmaya çalışan felsefe"),
    ("15.–17. yüzyıl felsefesi", "Rönesans ve bilimsel devrimle yöntem sorununu öne çıkaran felsefe"),
    ("18.–19. yüzyıl felsefesi", "Aydınlanma ile akla ve ilerlemeye güvenen felsefe"),
    ("20. yüzyıl felsefesi", "dil, varoluş ve bilim sorunlarını öne çıkaran felsefe"),
], {"oz": ("öne çıkan özelliği", "Öne çıkan özelliği", "{ad}: {deger}.")}, sekil=False)

T(K, "fel_okul", "felsefe okulu veya akımı", "11.1", 11, "Felsefe Tarihi", "Felsefe tarihindeki okul ve akımlar", ("ad", "gorus", "temsilci"), [
    ("Stoacılık", "erdemli yaşam, doğaya ve akla uygun yaşamaktır", "Zenon"),
    ("Kinizm", "mutluluk, toplumsal uzlaşımlardan bağımsız yalın bir yaşamdadır", "Diogenes"),
    ("Sofistler", "bilgi ve değerler kişiden kişiye göre değişir", "Protagoras, Gorgias"),
    ("Skolastik felsefe", "Hristiyan öğretisini akıl yoluyla temellendirmeye çalışır", "Thomas Aquinas"),
    ("Hümanizm", "insanı ve insan aklını düşüncenin merkezine alır", "Erasmus"),
    ("Aydınlanma", "toplumun akıl ve bilim yoluyla ilerleyeceğine inanır", "Voltaire"),
    ("Diyalektik materyalizm", "tarih, maddi koşullar ve sınıf çatışmasıyla ilerler", "Karl Marx"),
], {"gorus": GR, "temsilci": TM}, sekil=False)
