"""Adım 7 (Felsefe) — 120K için yazılmış yeni Maarif bilgi tabloları: felsefi kavramlar ve filozofları, felsefe alanlarının soruları,
filozofların bağlı olduğu okul ve akımlar, önerme türleri. Ders kitabı düzeyindeki yerleşik bilgilerdir."""
from kayit import Kayit
from sablonlar.tablo import T

KAYIT = Kayit("felsefe", "FEL")
K = KAYIT

T(K, "fel_kavram2", "felsefi kavram", "FEL-F09", 11, "4. Ünite: Felsefe Tarihi ve Mantık", "Felsefi kavramlar ve filozofları", ("ad", "tanim", "filozof"), [
    ("Tabula rasa", "insan zihninin doğuşta boş bir levha olduğu ve bilgilerin deneyimle yazıldığı görüşü", "John Locke"),
    ("Cogito", "'Düşünüyorum, öyleyse varım.' önermesiyle şüpheden kesin bilgiye ulaşma", "René Descartes"),
    ("Kategorik imperatif", "koşulsuz ve evrensel olarak uyulması gereken ahlak yasası", "Immanuel Kant"),
    ("Mağara alegorisi", "duyular dünyasının gölgeler, gerçek bilginin idealar dünyasına ait olduğunu anlatan benzetme", "Platon"),
    ("Altın orta", "erdemin aşırılık ile eksiklik arasındaki orta noktada bulunduğu görüşü", "Aristoteles"),
    ("Üstinsan", "kendi değerlerini yaratan ve sürü ahlakını aşan insan tipi", "Friedrich Nietzsche"),
    ("Doğa durumu", "devlet öncesinde insanın insanın kurdu olduğu, herkesin herkese karşı savaştığı durum", "Thomas Hobbes"),
    ("Genel irade", "toplumun ortak iyiliğini amaçlayan ve egemenliğin kaynağı olan irade", "Jean-Jacques Rousseau"),
    ("Güçler ayrılığı", "yasama, yürütme ve yargının ayrı organlara verilmesi gerektiği görüşü", "Montesquieu"),
    ("Yanlışlanabilirlik", "bilimsel bir önermenin deneyle yanlışlanabilir olması gerektiği ölçütü", "Karl Popper"),
    ("Paradigma", "bir dönemde bilim insanlarının ortak kabul ettiği kuram, yöntem ve değerler bütünü", "Thomas Kuhn"),
    ("Erdemli şehir", "halkın mutluluğa ulaşmak için yardımlaştığı, filozof yöneticinin yönettiği ideal devlet", "Farabi"),
    ("Uçan adam deneyi", "duyulardan bağımsız olarak da insanın kendi varlığının bilincinde olduğunu gösteren düşünce deneyi", "İbn Sina"),
    ("Asabiyet", "toplumsal dayanışma ve devletin kuruluşunu sağlayan bağlılık duygusu", "İbn Haldun"),
    ("Varoluş özden önce gelir", "insanın önce var olduğu, sonra seçimleriyle kendi özünü oluşturduğu görüşü", "Jean-Paul Sartre"),
    ("Ockham'ın usturası", "gereksiz varsayımların atılıp en yalın açıklamanın tercih edilmesi ilkesi", "Ockhamlı William"),
    ("Monadlar", "evreni oluşturan, bölünemeyen ruhsal ve bağımsız birimler", "Leibniz"),
    ("Faydacılık ilkesi", "doğru eylemin en çok sayıda insana en büyük mutluluğu sağlayan eylem olduğu görüşü", "Jeremy Bentham"),
], {"tanim": ("tanımı", "Tanımı", "{ad}: {deger}."), "filozof": ("ilgili filozof", "İlgili filozof", "{ad}: {deger}.")}, capraz=True)

T(K, "fel_soru", "felsefi soru", "FEL-F02", 10, "1. Ünite: Felsefeyle Tanışma", "Felsefe alanlarının soruları", ("ad", "dal"), [
    ("Bilgimizin sınırı var mıdır?", "bilgi felsefesi"), ("Doğru bilgi mümkün müdür?", "bilgi felsefesi"),
    ("Varlık var mıdır, varsa niteliği nedir?", "varlık felsefesi"), ("Evrenin ana maddesi nedir?", "varlık felsefesi"),
    ("İyi ve kötünün ölçütü nedir?", "ahlak felsefesi"), ("Özgür irade var mıdır?", "ahlak felsefesi"),
    ("Güzel nedir?", "sanat felsefesi"), ("Sanat eserinin değeri nereden gelir?", "sanat felsefesi"),
    ("İdeal devlet nasıl olmalıdır?", "siyaset felsefesi"), ("İktidarın meşruiyeti neye dayanır?", "siyaset felsefesi"),
    ("Tanrı'nın varlığı kanıtlanabilir mi?", "din felsefesi"), ("Bilimsel bilginin değeri nedir?", "bilim felsefesi"),
    ("Zihin ile beden arasındaki ilişki nedir?", "zihin felsefesi"),
], {"dal": ("ilgili felsefe alanı", "İlgili felsefe alanı", "{ad} — {deger}.")})

T(K, "filozof_okul", "filozof", "FEL-F08", 11, "4. Ünite: Felsefe Tarihi ve Mantık", "Filozofların bağlı olduğu okul ve akımlar", ("ad", "okul"), [
    ("Kıbrıslı Zenon", "Stoacılık"), ("Epiktetos", "Stoacılık"), ("Sinoplu Diogenes", "Kinizm"), ("Antisthenes", "Kinizm"),
    ("Protagoras", "Sofistler"), ("Gorgias", "Sofistler"), ("Thomas Aquinas", "Skolastik felsefe"), ("Anselmus", "Skolastik felsefe"),
    ("Erasmus", "Hümanizm"), ("Voltaire", "Aydınlanma"), ("Diderot", "Aydınlanma"), ("Karl Marx", "Diyalektik materyalizm"),
    ("Auguste Comte", "Pozitivizm"), ("William James", "Pragmatizm"), ("John Dewey", "Pragmatizm"), ("Edmund Husserl", "Fenomenoloji"),
    ("Ludwig Wittgenstein", "Analitik felsefe"), ("Henri Bergson", "Entüisyonizm"), ("Martin Heidegger", "Varoluşçuluk"),
], {"okul": ("bağlı olduğu okul ya da akım", "Bağlı olduğu okul", "{ad}: {deger}.")})

T(K, "onerme_ornek", "önerme", "FEL-F10", 11, "4. Ünite: Felsefe Tarihi ve Mantık", "Önermeleri nicelik ve niteliğe göre sınıflandırma", ("ad", "tur"), [
    ("Bütün insanlar ölümlüdür.", "tümel olumlu (A)"), ("Bütün kuşlar yumurtlar.", "tümel olumlu (A)"),
    ("Hiçbir balık memeli değildir.", "tümel olumsuz (E)"), ("Hiçbir üçgen dört kenarlı değildir.", "tümel olumsuz (E)"),
    ("Bazı öğrenciler sporcudur.", "tikel olumlu (I)"), ("Bazı çiçekler kokuludur.", "tikel olumlu (I)"),
    ("Bazı meyveler tatlı değildir.", "tikel olumsuz (O)"), ("Bazı kitaplar ilgi çekici değildir.", "tikel olumsuz (O)"),
    ("Sokrates bir filozoftur.", "tekil olumlu"), ("Ankara bir liman kenti değildir.", "tekil olumsuz"),
], {"tur": ("önerme türü", "Önerme türü", "{ad} — {deger}.")})
