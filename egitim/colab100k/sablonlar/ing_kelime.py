"""İngilizce — kelime ve ifade tabloları (Türkçe karşılıklar, eş/zıt anlamlılar, düzensiz fiiller, deyimsel fiiller)."""
from .ing import KAYIT as K
from .tablo import T

A = ("Türkçe anlamı", "Türkçe anlamı", "{ad}: {deger}.")


def tema(ad, sinif, unite, veri):
    T(K, ad, "İngilizce sözcük", f"{sinif}.1", sinif, unite, f"Kelime bilgisi: {unite}", ("ad", "tr"), veri, {"tr": A}, sekil=False)


tema("aile", 9, "Family and Friends", [("aunt", "teyze / hala"), ("uncle", "amca / dayı"), ("cousin", "kuzen"), ("nephew", "erkek yeğen"), ("niece", "kız yeğen"),
     ("grandparents", "büyükanne ve büyükbaba"), ("sibling", "kardeş"), ("twin", "ikiz"), ("husband", "koca / eş (erkek)"), ("wife", "karı / eş (kadın)"),
     ("neighbour", "komşu"), ("relative", "akraba"), ("friendship", "arkadaşlık"), ("stepfather", "üvey baba"), ("only child", "tek çocuk")])
tema("meslek", 9, "Jobs and Work", [("lawyer", "avukat"), ("engineer", "mühendis"), ("nurse", "hemşire"), ("pharmacist", "eczacı"), ("architect", "mimar"),
     ("accountant", "muhasebeci"), ("firefighter", "itfaiyeci"), ("plumber", "tesisatçı"), ("journalist", "gazeteci"), ("vet", "veteriner"), ("dentist", "diş hekimi"),
     ("mechanic", "tamirci"), ("farmer", "çiftçi"), ("pilot", "pilot"), ("chef", "aşçı (şef)"), ("salary", "maaş"), ("employee", "çalışan"), ("employer", "işveren")])
tema("yemek", 9, "Food and Drink", [("delicious", "lezzetli"), ("spicy", "acı (baharatlı)"), ("sour", "ekşi"), ("bitter", "acı (tadı)"), ("salty", "tuzlu"),
     ("recipe", "yemek tarifi"), ("ingredient", "malzeme"), ("flour", "un"), ("dessert", "tatlı"), ("vegetable", "sebze"), ("boil", "kaynatmak"), ("fry", "kızartmak"),
     ("bake", "fırında pişirmek"), ("slice", "dilim"), ("bowl", "kâse"), ("menu", "yemek listesi")])
tema("ev", 9, "House and Home", [("ceiling", "tavan"), ("floor", "zemin / kat"), ("stairs", "merdiven"), ("roof", "çatı"), ("kitchen", "mutfak"), ("bedroom", "yatak odası"),
     ("wardrobe", "gardırop"), ("shelf", "raf"), ("curtain", "perde"), ("carpet", "halı"), ("garden", "bahçe"), ("rent", "kira"), ("furniture", "mobilya"),
     ("neighbourhood", "mahalle"), ("tidy", "derli toplu"), ("messy", "dağınık")])
tema("okul", 9, "School Life", [("timetable", "ders programı"), ("subject", "ders (konu)"), ("homework", "ev ödevi"), ("exam", "sınav"), ("grade", "not (puan)"),
     ("classmate", "sınıf arkadaşı"), ("principal", "okul müdürü"), ("library", "kütüphane"), ("dictionary", "sözlük"), ("break", "teneffüs"), ("uniform", "okul forması"),
     ("graduate", "mezun olmak"), ("fail", "başarısız olmak"), ("pass", "geçmek (sınavı)"), ("lesson", "ders (saat)"), ("absent", "devamsız (yok)")])
tema("seyahat", 10, "Travel", [("passport", "pasaport"), ("luggage", "bagaj"), ("flight", "uçuş"), ("departure", "kalkış"), ("arrival", "varış"), ("ticket", "bilet"),
     ("destination", "varış yeri"), ("abroad", "yurt dışı"), ("journey", "yolculuk"), ("platform", "peron"), ("delay", "gecikme"), ("souvenir", "hatıra eşya"),
     ("accommodation", "konaklama"), ("sightseeing", "gezip görme"), ("tourist guide", "turist rehberi"), ("map", "harita")])
tema("saglik", 10, "Health", [("headache", "baş ağrısı"), ("fever", "ateş (hastalık)"), ("cough", "öksürük"), ("medicine", "ilaç"), ("prescription", "reçete"),
     ("injury", "yaralanma"), ("patient", "hasta"), ("healthy", "sağlıklı"), ("exercise", "egzersiz"), ("diet", "beslenme düzeni"), ("sore throat", "boğaz ağrısı"),
     ("toothache", "diş ağrısı"), ("recover", "iyileşmek"), ("appointment", "randevu"), ("allergy", "alerji")])
tema("teknoloji", 10, "Technology", [("device", "cihaz"), ("screen", "ekran"), ("keyboard", "klavye"), ("download", "indirmek"), ("upload", "yüklemek"),
     ("password", "parola"), ("invention", "icat"), ("inventor", "mucit"), ("battery", "pil / batarya"), ("charge", "şarj etmek"), ("software", "yazılım"),
     ("website", "internet sitesi"), ("search", "aramak (bilgi)"), ("robot", "robot"), ("wireless", "kablosuz"), ("update", "güncellemek")])
tema("cevre", 11, "Environment", [("pollution", "kirlilik"), ("recycle", "geri dönüştürmek"), ("waste", "atık"), ("climate", "iklim"), ("drought", "kuraklık"),
     ("flood", "sel"), ("earthquake", "deprem"), ("endangered", "nesli tükenmekte olan"), ("habitat", "yaşam alanı"), ("renewable", "yenilenebilir"),
     ("protect", "korumak"), ("forest", "orman"), ("global warming", "küresel ısınma"), ("species", "tür (canlı)"), ("resource", "kaynak")])
tema("duygu", 9, "Feelings and Personality", [("angry", "kızgın"), ("anxious", "kaygılı"), ("proud", "gururlu"), ("jealous", "kıskanç"), ("generous", "cömert"),
     ("honest", "dürüst"), ("shy", "utangaç"), ("lazy", "tembel"), ("hard-working", "çalışkan"), ("patient (adj.)", "sabırlı"), ("brave", "cesur"), ("polite", "kibar"),
     ("rude", "kaba"), ("selfish", "bencil"), ("cheerful", "neşeli"), ("bored", "sıkılmış")])
tema("spor", 9, "Sports and Hobbies", [("referee", "hakem"), ("score", "sayı yapmak"), ("champion", "şampiyon"), ("team", "takım"), ("tournament", "turnuva"),
     ("coach", "antrenör"), ("athlete", "atlet / sporcu"), ("stadium", "stadyum"), ("hobby", "hobi"), ("win", "kazanmak"), ("lose", "kaybetmek"), ("match", "maç"),
     ("trophy", "kupa"), ("fan", "taraftar"), ("chess", "satranç")])
tema("hava", 9, "Weather and Seasons", [("sunny", "güneşli"), ("cloudy", "bulutlu"), ("foggy", "sisli"), ("windy", "rüzgârlı"), ("stormy", "fırtınalı"),
     ("snowy", "karlı"), ("rainy", "yağmurlu"), ("freezing", "dondurucu soğuk"), ("temperature", "sıcaklık"), ("forecast", "hava tahmini"), ("thunder", "gök gürültüsü"),
     ("lightning", "şimşek"), ("autumn", "sonbahar"), ("spring", "ilkbahar"), ("humid", "nemli")])
tema("sehir", 10, "City Life", [("traffic jam", "trafik sıkışıklığı"), ("crowded", "kalabalık"), ("noisy", "gürültülü"), ("pedestrian", "yaya"), ("square", "meydan"),
     ("bridge", "köprü"), ("museum", "müze"), ("pharmacy", "eczane"), ("bakery", "fırın (dükkân)"), ("post office", "postane"), ("town hall", "belediye binası"),
     ("suburb", "banliyö"), ("skyscraper", "gökdelen"), ("crossroads", "kavşak"), ("underground", "metro")])
tema("alisveris", 10, "Shopping", [("cheap", "ucuz"), ("expensive", "pahalı"), ("discount", "indirim"), ("receipt", "fiş / makbuz"), ("cash", "nakit"),
     ("customer", "müşteri"), ("cashier", "kasiyer"), ("refund", "para iadesi"), ("size", "beden"), ("try on", "denemek (giysi)"), ("bargain", "kelepir"),
     ("price", "fiyat"), ("shop assistant", "satış görevlisi"), ("change", "para üstü"), ("afford", "parası yetmek")])
tema("vucut", 9, "Body", [("shoulder", "omuz"), ("elbow", "dirsek"), ("knee", "diz"), ("ankle", "ayak bileği"), ("wrist", "el bileği"), ("forehead", "alın"),
     ("cheek", "yanak"), ("chin", "çene"), ("eyebrow", "kaş"), ("neck", "boyun"), ("thumb", "başparmak"), ("heel", "topuk"), ("chest", "göğüs"), ("back", "sırt")])
tema("giyim", 9, "Clothes", [("jacket", "ceket"), ("trousers", "pantolon"), ("skirt", "etek"), ("scarf", "atkı"), ("gloves", "eldiven"), ("boots", "bot / çizme"),
     ("sweater", "kazak"), ("belt", "kemer"), ("tie", "kravat"), ("pocket", "cep"), ("sleeve", "kol (giysi)"), ("collar", "yaka"), ("raincoat", "yağmurluk"), ("slippers", "terlik")])
tema("doga", 10, "Nature", [("valley", "vadi"), ("cliff", "uçurum"), ("waterfall", "şelale"), ("desert", "çöl"), ("island", "ada"), ("coast", "kıyı"),
     ("cave", "mağara"), ("lake", "göl"), ("hill", "tepe"), ("stream", "dere"), ("volcano", "yanardağ"), ("meadow", "çayır"), ("peninsula", "yarımada"), ("glacier", "buzul")])
tema("medya", 11, "Media and Communication", [("headline", "manşet"), ("article", "makale"), ("advertisement", "reklam"), ("audience", "izleyici kitlesi"),
     ("broadcast", "yayın"), ("reporter", "muhabir"), ("interview", "röportaj"), ("channel", "kanal"), ("documentary", "belgesel"), ("subtitle", "alt yazı"),
     ("editor", "editör"), ("viewer", "izleyici"), ("rumour", "söylenti")])
tema("fiil1", 9, "Common Verbs", [("borrow", "ödünç almak"), ("lend", "ödünç vermek"), ("arrive", "varmak"), ("leave", "ayrılmak"), ("explain", "açıklamak"),
     ("describe", "betimlemek"), ("decide", "karar vermek"), ("forget", "unutmak"), ("remember", "hatırlamak"), ("prefer", "tercih etmek"), ("improve", "geliştirmek"),
     ("avoid", "kaçınmak"), ("allow", "izin vermek"), ("refuse", "reddetmek"), ("achieve", "başarmak"), ("believe", "inanmak"), ("complain", "şikâyet etmek")])
tema("sifat1", 10, "Common Adjectives", [("ancient", "çok eski / antik"), ("narrow", "dar"), ("wide", "geniş"), ("deep", "derin"), ("shallow", "sığ"),
     ("heavy", "ağır"), ("empty", "boş"), ("full", "dolu"), ("dangerous", "tehlikeli"), ("safe", "güvenli"), ("famous", "ünlü"), ("useful", "yararlı"),
     ("necessary", "gerekli"), ("possible", "mümkün"), ("difficult", "zor"), ("comfortable", "rahat")])

T(K, "es_anlam", "İngilizce sözcük", "10.2", 10, "Vocabulary", "Eş anlamlı sözcükler", ("ad", "es"), [
    ("huge", "enormous"), ("begin", "start"), ("finish", "complete"), ("quick", "fast"), ("happy", "glad"), ("smart", "intelligent"), ("tiny", "minute"),
    ("difficult", "hard"), ("choose", "select"), ("buy", "purchase"), ("help", "assist"), ("answer", "reply"), ("angry", "furious"), ("look for", "search for"),
    ("gift", "present"), ("rich", "wealthy"), ("brave", "courageous"), ("correct", "right"), ("hide", "conceal"), ("enough", "sufficient"),
], {"es": ("eş anlamlısı", "Eş anlamlısı", "\"{ad}\" sözcüğünün eş anlamlısı: {deger}.")}, sekil=False)

T(K, "zit_anlam", "İngilizce sözcük", "10.2", 10, "Vocabulary", "Zıt anlamlı sözcükler", ("ad", "zit"), [
    ("ancient", "modern"), ("cheap", "expensive"), ("generous", "mean"), ("early", "late"), ("heavy", "light"), ("narrow", "wide"), ("deep", "shallow"),
    ("arrive", "leave"), ("remember", "forget"), ("accept", "refuse"), ("increase", "decrease"), ("polite", "rude"), ("brave", "cowardly"), ("full", "empty"),
    ("borrow", "lend"), ("noisy", "quiet"), ("win", "lose"), ("safe", "dangerous"), ("rough", "smooth"), ("tight", "loose"),
], {"zit": ("zıt anlamlısı", "Zıt anlamlısı", "\"{ad}\" sözcüğünün zıt anlamlısı: {deger}.")}, sekil=False)

T(K, "duzensiz_fiil", "fiil", "9.2", 9, "Grammar", "Düzensiz fiiller", ("ad", "v2", "v3", "tr"), [
    ("go", "went", "gone", "gitmek"), ("see", "saw", "seen", "görmek"), ("eat", "ate", "eaten", "yemek"), ("write", "wrote", "written", "yazmak"),
    ("take", "took", "taken", "(eline) almak, götürmek"), ("give", "gave", "given", "vermek"), ("speak", "spoke", "spoken", "konuşmak"), ("break", "broke", "broken", "kırmak"),
    ("choose", "chose", "chosen", "seçmek"), ("drive", "drove", "driven", "araba sürmek"), ("fly", "flew", "flown", "uçmak"), ("know", "knew", "known", "bilmek"),
    ("swim", "swam", "swum", "yüzmek"), ("begin", "began", "begun", "başlamak"), ("sing", "sang", "sung", "şarkı söylemek"), ("drink", "drank", "drunk", "içmek"),
    ("buy", "bought", "bought", "satın almak"), ("teach", "taught", "taught", "öğretmek"), ("catch", "caught", "caught", "yakalamak"), ("think", "thought", "thought", "düşünmek"),
    ("bring", "brought", "brought", "getirmek"), ("sleep", "slept", "slept", "uyumak"), ("leave", "left", "left", "ayrılmak"), ("meet", "met", "met", "tanışmak / buluşmak"),
    ("find", "found", "found", "bulmak"), ("make", "made", "made", "yapmak"), ("tell", "told", "told", "söylemek / anlatmak"), ("sell", "sold", "sold", "satmak"),
    ("forget", "forgot", "forgotten", "unutmak"), ("wear", "wore", "worn", "giymek"), ("steal", "stole", "stolen", "çalmak (hırsızlık)"), ("ride", "rode", "ridden", "binmek"),
    ("grow", "grew", "grown", "büyümek / yetiştirmek"), ("throw", "threw", "thrown", "fırlatmak"), ("fall", "fell", "fallen", "düşmek"), ("hide", "hid", "hidden", "saklamak"),
], {"v2": ("geçmiş zaman (V2) biçimi", "Geçmiş zaman (V2) biçimi", "\"{ad}\" fiilinin V2 biçimi: {deger}."),
    "v3": ("üçüncü hâli (V3)", "Üçüncü hâli (V3)", "\"{ad}\" fiilinin V3 biçimi: {deger}."), "tr": A}, sekil=True, capraz=True)

T(K, "phrasal", "deyimsel fiil (phrasal verb)", "11.2", 11, "Vocabulary", "Deyimsel fiiller", ("ad", "tr"), [
    ("look after", "bakmak, ilgilenmek"), ("give up", "vazgeçmek, bırakmak"), ("look for", "aramak"), ("find out", "öğrenmek, ortaya çıkarmak"),
    ("put off", "ertelemek"), ("turn down", "reddetmek / sesini kısmak"), ("get on with", "iyi geçinmek"), ("set up", "kurmak"), ("take off", "havalanmak / çıkarmak (giysi)"),
    ("run out of", "tükenmek, bitirmek"), ("come across", "tesadüfen rastlamak"), ("look forward to", "dört gözle beklemek"), ("carry on", "devam etmek"),
    ("break down", "bozulmak (makine)"), ("pick up", "almak (birini arabayla) / yerden kaldırmak"), ("grow up", "büyümek (insan)"), ("call off", "iptal etmek"),
    ("get up", "kalkmak (yataktan)"), ("fill in", "doldurmak (form)"), ("turn up", "ortaya çıkmak / sesini açmak"),
], {"tr": A}, sekil=False)

T(K, "modal", "kip (modal)", "10.3", 10, "Grammar", "Kipler ve anlamları", ("ad", "anlam"), [
    ("must", "zorunluluk (konuşanın kendi düşüncesiyle)"), ("have to", "dış koşullardan doğan zorunluluk"), ("mustn't", "yasak"), ("don't have to", "zorunluluk olmaması"),
    ("can (ability)", "şimdiki yetenek"), ("should", "öneri, tavsiye"), ("might", "zayıf olasılık"), ("may (permission)", "kibar izin isteme"), ("could (past ability)", "geçmişteki yetenek"),
    ("would you mind", "kibar rica"), ("had better", "aksi hâlde kötü sonuç doğacağı uyarısı"), ("needn't", "gereklilik olmaması"),
], {"anlam": ("anlattığı anlam", "Anlattığı anlam", "{ad}: {deger}.")}, sekil=False)

T(K, "kelime_turetme", "sözcük", "11.2", 11, "Vocabulary", "Sözcük türetme (ekler)", ("ad", "isim"), [
    ("happy", "happiness"), ("kind", "kindness"), ("develop", "development"), ("improve", "improvement"), ("decide", "decision"), ("educate", "education"),
    ("invent", "invention"), ("free", "freedom"), ("friend", "friendship"), ("able", "ability"), ("responsible", "responsibility"), ("important", "importance"),
    ("different", "difference"), ("perform", "performance"), ("know", "knowledge"), ("child", "childhood"),
], {"isim": ("isim (noun) biçimi", "İsim (noun) biçimi", "\"{ad}\" sözcüğünün isim biçimi: {deger}.")}, sekil=False)

T(K, "make_do", "ifade", "10.2", 10, "Vocabulary", "Make / do / take / have eşdizimleri", ("ad", "fiil"), [
    ("___ homework", "do"), ("___ a mistake", "make"), ("___ a decision", "make"), ("___ the shopping", "do"), ("___ a photo", "take"), ("___ breakfast", "have"),
    ("___ a noise", "make"), ("___ exercise", "do"), ("___ a shower", "take"), ("___ friends", "make"), ("___ the dishes", "do"), ("___ a break", "take"),
    ("___ a party", "have"), ("___ an effort", "make"), ("___ your best", "do"), ("___ a look", "take"),
], {"fiil": ("boşluğa gelen fiil", "Boşluğa gelen fiil", "\"{ad}\" ifadesinde boşluğa gelen fiil: {deger}.")}, sekil=False)
