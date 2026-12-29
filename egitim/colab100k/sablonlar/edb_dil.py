"""Edebiyat I — kodla doğrulanan dil bilgisi ve şiir bilgisi aileleri."""
from cekirdek import Soru, m
from .edb import KAYIT as K
from .ortak import kontrol
from .turkce import buyuk_bas, buyuk_uyum, kucuk_uyum, hece_sayisi, ek_de, ek_ci, unluler, KALIN, YUVARLAK

SOZCUK = ["armut", "kapı", "çiçek", "kalem", "kitap", "otobüs", "elma", "defter", "kardeş", "pencere", "bardak", "yıldız", "masa", "silgi", "saat", "kanepe",
          "anne", "dünya", "orman", "sabah", "akşam", "güneş", "toprak", "insan", "doktor", "kuzu", "börek", "gözlük", "sokak", "bulut", "ayakkabı", "televizyon",
          "radyo", "şeker", "limon", "domates", "kahve", "çocuk", "öğretmen", "bilgisayar", "telefon", "yağmur", "rüzgâr", "deniz", "tavuk", "ekmek", "kuş", "gömlek",
          "kâğıt", "fırın", "doğru", "ılık", "pamuk", "uzun", "büyük", "küçük", "güzel", "kolay", "sevgi", "mektup", "tiyatro", "otomobil", "kardeşlik", "ödev"]
SOZCUK = [s for s in SOZCUK if len(unluler(s)) >= 2]


def sec_ornek(r, havuz, kosul, n_dogru=1, n=5):
    d = [s for s in havuz if kosul(s)]
    y = [s for s in havuz if not kosul(s)]
    kontrol(len(d) >= n_dogru and len(y) >= n - n_dogru)
    return r.sample(d, n_dogru), r.sample(y, n - n_dogru)


def metin_soru(soru, dogru, yanlislar, cozum, r):
    y = [x for x in dict.fromkeys(yanlislar) if x != dogru]
    kontrol(len(y) >= 4)
    return Soru(soru, cozum=cozum, sonuc=dogru, dogru=dogru, secenekler=[dogru] + r.sample(y, 4), bicim=lambda t: t, sirali=False)


def bas(s):
    return buyuk_bas(s)


@K.aile(kod="9.2", sinif=9, unite="Dil Bilgisi", kazanim="Ünlü uyumları", formlar=8)
def unlu_uyumu(r, f):
    tur = "büyük ünlü uyumu" if f < 4 else "küçük ünlü uyumu"
    fn = buyuk_uyum if f < 4 else kucuk_uyum
    acik = ("Büyük ünlü uyumunda bir sözcükteki ünlülerin hepsi kalın (a, ı, o, u) ya da hepsi ince (e, i, ö, ü) olmalıdır." if f < 4 else
            "Küçük ünlü uyumunda düz ünlüden sonra düz ünlü; yuvarlak ünlüden sonra ya düz-geniş (a, e) ya da dar-yuvarlak (u, ü) ünlü gelir.")
    g = f % 4
    if g in (0, 1):
        d, y = sec_ornek(r, SOZCUK, fn)
        soru = f"Aşağıdaki sözcüklerden hangisi {tur}na uyar?" if g == 0 else f"{bas(tur)} bakımından incelendiğinde aşağıdaki sözcüklerden hangisi bu kurala uygundur?"
        return metin_soru(soru, bas(d[0]), [bas(x) for x in y] + [bas(s) for s in SOZCUK if not fn(s)], [acik, f"{bas(d[0])}: ünlüler {', '.join(unluler(d[0]))} → kurala uyar."], r)
    if g == 2:
        y, d = sec_ornek(r, SOZCUK, fn, n_dogru=4)
        return metin_soru(f"Aşağıdaki sözcüklerden hangisi {tur}na uymaz?", bas(d[0]), [bas(x) for x in y] + [bas(s) for s in SOZCUK if fn(s)],
                          [acik, f"{bas(d[0])}: ünlüler {', '.join(unluler(d[0]))} → kurala uymaz."], r)
    sec = r.sample(SOZCUK, 5)
    v = sum(1 for s in sec if fn(s))
    return Soru(f"\"{', '.join(sec)}\" sözcüklerinden kaç tanesi {tur}na uyar?", v, [], [acik] + [f"{s}: {'uyar' if fn(s) else 'uymaz'}" for s in sec], f"${v}$",
                secenekler=[v] + [x for x in range(6) if x != v][:4], bicim=lambda t: m(str(t)), sirali=False)


CUMLE = ["Kardeşim bahçede top oynuyor.", "Yarın sabah erkenden yola çıkacağız.", "Kitabı okuyunca çok duygulandım.", "Sınıfın penceresinden deniz görünüyor.",
         "Akşam yemeğinden sonra yürüyüşe çıktık.", "Öğretmenimiz bize yeni bir şiir okudu.", "Kış gelince kuşlar güneye göç eder.", "Annem mutfakta çorba pişiriyor.",
         "Bu yaz köyümüze gideceğiz.", "Ödevimi bitirince arkadaşımı aradım.", "Kütüphanede sessizce ders çalıştık.", "Rüzgâr bütün gece pencereleri sarstı."]


@K.aile(kod="9.2", sinif=9, unite="Dil Bilgisi", kazanim="Hece bilgisi", formlar=5)
def hece(r, f):
    if f in (0, 1):
        s = r.choice(SOZCUK)
        v = hece_sayisi(s)
        soru = f"\"{s}\" sözcüğü kaç hecelidir?" if f == 0 else f"\"{bas(s)}\" sözcüğünün hece sayısı aşağıdakilerden hangisidir?"
        return Soru(soru, v, [], ["Türkçede her hecede bir ünlü bulunur; ünlü sayısı hece sayısını verir.", f"Ünlüler: {', '.join(unluler(s))} → ${v}$ hece."], f"${v}$",
                    secenekler=[v] + [x for x in range(1, 8) if x != v][:4], bicim=lambda t: m(str(t)), sirali=False)
    if f == 2:
        hedef = r.choice([2, 3, 4])
        d, y = sec_ornek(r, SOZCUK, lambda s: hece_sayisi(s) == hedef)
        return metin_soru(f"Aşağıdaki sözcüklerden hangisi {hedef} hecelidir?", d[0], y + [s for s in SOZCUK if hece_sayisi(s) != hedef], [f"{d[0]}: {hedef} ünlü → {hedef} hece."], r)
    c = r.choice(CUMLE)
    v = hece_sayisi(c)
    if f == 3:
        return Soru(f"\"{c}\" cümlesi kaç heceden oluşur?", v, [], ["Ünlüler sayılır; her ünlü bir hece oluşturur.", f"Toplam ${v}$ hece."], f"${v}$",
                    secenekler=[v] + [v + d for d in (-2, -1, 1, 2)], bicim=lambda t: m(str(t)), sirali=False)
    s = r.choice(SOZCUK)
    v = sum(1 for i, c_ in enumerate(s) if c_ in "aeıioöuüâîû")
    return Soru(f"\"{s}\" sözcüğündeki ünlü harf sayısı ile hece sayısı arasındaki ilişki için aşağıdakilerden hangisi doğrudur?", cozum=["Türkçede hece sayısı ünlü sayısına eşittir."],
                sonuc="İkisi de eşittir.", dogru="İkisi de eşittir.", secenekler=["İkisi de eşittir.", "Hece sayısı ünlü sayısından fazladır.", "Hece sayısı ünlü sayısından azdır.",
                                                                                   "Hece sayısı ünsüz sayısına eşittir.", "Aralarında bir ilişki yoktur."], bicim=lambda t: t, sirali=False)


DIZE = ["Gece yarısı", "Uzaklarda bir ses", "Bahar geldi bağlara", "Kuşlar uçar dallardan", "Yollar uzar gider", "Gönlüm sana yandı", "Sabah olur gün doğar",
        "Dağlar kara bürünmüş", "Irmak akar durmadan", "Bir çocuk gülüyor", "Sessiz bir akşam", "Deniz mavi gök mavi", "Elleri soğuk kaldı", "Rüzgâr çalar kapıyı",
        "Bir yol gider ovadan aşağı", "Sılaya dönmek ister bu gönül", "Kırlarda koşan çocuklar şen", "Uzak dağların ardında bir köy",
        "Ağaçların gölgesinde oturduk", "Güneş batarken deniz kızıllaştı", "Bekledim seni yıllarca", "Pencereden bakan yaşlı kadın",
        "Bulutlar geçer başımızdan", "Toprak kokusu doldu odaya", "Yağmur damlası cama vurdu", "Sevgi en güzel çiçektir"]


@K.aile(kod="9.3", sinif=9, unite="Şiir", kazanim="Ölçü (hece ölçüsü)", formlar=3, sekil=(2,))
def hece_olcusu(r, f):
    if f in (0, 2):
        d = r.choice(DIZE)
        v = hece_sayisi(d)
        so = Soru(f"\"{d}\" dizesi kaçlı hece ölçüsüyle yazılmıştır?" if f == 0 else "Görseldeki dize kaçlı hece ölçüsüyle yazılmıştır?", v, [],
                  ["Hece ölçüsünde dizedeki heceler sayılır.", f"Hece sayısı: ${v}$."], f"${v}$'li", secenekler=[v] + [x for x in (5, 6, 7, 8, 9, 10, 11) if x != v][:4],
                  bicim=lambda t: m(str(t)) + "'li", sirali=False)
        if f == 2:
            so.sekil = ("tablo", dict(basliklar=["Dize"], satirlar=[[d]]))
            so.verilenler = f"Dize: {d}"
        return so
    hedef = r.choice([7, 8, 11])
    d, y = sec_ornek(r, DIZE, lambda s: hece_sayisi(s) == hedef)
    return metin_soru(f"Aşağıdaki dizelerden hangisi {hedef}'li hece ölçüsüyle yazılmıştır?", d[0], y, [f"\"{d[0]}\": {hedef} hece."], r)


AILE = {"A": ["Kuşlar öter dallarda", "Çiçek açar yollarda", "Kuzular gezer bağlarda", "Sesler yankılanır dağlarda"],
        "B": ["Irmak durmadan akar", "Gece kandilini yakar", "Çoban yamaca bakar", "Güneş doğudan çıkar"],
        "C": ["Gönül yine seni özler", "Gözlerim yolunu gözler", "Dilime düşer eski sözler", "Rüzgârda savrulur izler"],
        "D": ["Sensiz geçmez zamanım", "Sana yanar bu canım", "Sevgi dolu her anım", "Kalmadı hiç dermanım"]}
DUZEN = {"aabb": "Düz uyak (aabb)", "abab": "Çapraz uyak (abab)", "abba": "Sarmal uyak (abba)", "aaxa": "Mani tipi (aaxa)"}


@K.aile(kod="9.3", sinif=9, unite="Şiir", kazanim="Uyak düzeni", formlar=2, sekil=(1,))
def uyak_duzeni(r, f):
    duzen = r.choice(list(DUZEN))
    aileler = r.sample(list(AILE), 3)
    eslem = {"a": aileler[0], "b": aileler[1], "x": aileler[2]}
    kullan = {k: r.sample(AILE[v], 3) for k, v in eslem.items()}
    satir = [kullan[h].pop() for h in duzen]
    dogru = DUZEN[duzen]
    secen = list(DUZEN.values()) + ["Serbest (uyaksız)"]
    so = Soru(("Aşağıdaki dörtlüğün uyak düzeni hangisidir?\n" + "\n".join(satir)) if f == 0 else "Görseldeki dörtlüğün uyak düzeni aşağıdakilerden hangisidir?",
              cozum=["Dize sonlarındaki ses benzerlikleri harflerle gösterilir.", f"Dize sonları: {', '.join(s.split()[-1] for s in satir)} → {duzen}."], sonuc=dogru, dogru=dogru,
              secenekler=secen, bicim=lambda t: t, sirali=False)
    if f == 1:
        so.sekil = ("tablo", dict(basliklar=["Dörtlük"], satirlar=[[s] for s in satir]))
        so.verilenler = " / ".join(satir)
    return so


KOK_DE = ["sokak", "kitap", "ağaç", "park", "bahçe", "okul", "şehir", "köy", "sınıf", "mutfak", "otobüs", "uçak", "deniz", "sepet", "kalem", "dolap", "masa", "çarşı", "yurt", "Ankara"]
YUMUSAR = [("kitap", "kitabı"), ("ağaç", "ağacı"), ("kanat", "kanadı"), ("çocuk", "çocuğu"), ("renk", "rengi"), ("dolap", "dolabı"), ("kazak", "kazağı"), ("yaprak", "yaprağı"), ("bıçak", "bıçağı")]
YUMUSAMAZ = [("top", "topu"), ("saç", "saçı"), ("ok", "oku"), ("süt", "sütü"), ("ip", "ipi"), ("at", "atı"), ("hap", "hapı"), ("kalem", "kalemi"), ("masa", "masası"), ("defter", "defteri")]
DUSER = [("ağız", "ağzı"), ("burun", "burnu"), ("gönül", "gönlü"), ("oğul", "oğlu"), ("alın", "alnı"), ("karın", "karnı"), ("boyun", "boynu"), ("akıl", "aklı"), ("şehir", "şehri"), ("ömür", "ömrü"), ("beyin", "beyni")]
DUSMEZ = [("kalem", "kalemi"), ("kitap", "kitabı"), ("güneş", "güneşi"), ("ırmak", "ırmağı"), ("kapı", "kapısı"), ("pencere", "penceresi"), ("deniz", "denizi"), ("orman", "ormanı")]
YANLIS = [("herkez", "herkes"), ("yanlız", "yalnız"), ("yalnış", "yanlış"), ("şöför", "şoför"), ("orjinal", "orijinal"), ("eşortman", "eşofman"), ("makina", "makine"),
          ("traş", "tıraş"), ("süpriz", "sürpriz"), ("egzos", "egzoz"), ("labaratuvar", "laboratuvar"), ("antreman", "antrenman"), ("meyva", "meyve"), ("kirbit", "kibrit"),
          ("yalnışlık", "yanlışlık"), ("entellektüel", "entelektüel"), ("kıravat", "kravat"), ("pantolon_", "pantolon")]
YANLIS = [(a, b) for a, b in YANLIS if not a.endswith("_")]


def daralt(fiil):
    u = unluler(fiil[:-1])
    on = u[-1] if u else "a"
    kalin = on in KALIN
    yuv = on in YUVARLAK
    yeni = ("u" if yuv else "ı") if kalin else ("ü" if yuv else "i")
    return fiil[:-1] + yeni + "yor"


DARALAN = ["başla", "bekle", "oyna", "söyle", "ara", "izle", "anla", "dinle", "ağla", "temizle", "topla", "özle"]
DARALMAYAN = [("gel", "geliyor"), ("yaz", "yazıyor"), ("koş", "koşuyor"), ("gör", "görüyor"), ("bil", "biliyor"), ("otur", "oturuyor"), ("al", "alıyor"), ("düşün", "düşünüyor")]


@K.aile(kod="9.2", sinif=9, unite="Dil Bilgisi", kazanim="Ses olayları", formlar=10)
def ses_olaylari(r, f):
    if f in (0, 1):
        sert = [k for k in KOK_DE if k[-1] in "fstkçşhp"]
        yumusak = [k for k in KOK_DE if k[-1] not in "fstkçşhp"]
        if f == 0:
            d = r.choice(sert)
            return metin_soru("Aşağıdaki sözcüklerden hangisine bulunma eki (-de/-da) getirildiğinde ünsüz benzeşmesi (sertleşme) olur?", bas(d), [bas(x) for x in yumusak],
                              ["Sert ünsüzle (f, s, t, k, ç, ş, h, p) biten sözcüklere gelen -de/-da eki -te/-ta olur.", f"{d} → {ek_de(d)}."], r)
        k = r.choice(KOK_DE)
        dogru = ek_de(k)
        govde = k
        yanlis = [govde + x for x in ("da", "de", "ta", "te") if govde + x != dogru] + [govde + "'da", govde + "dan"]
        return metin_soru(f"\"{k}\" sözcüğünün bulunma eki almış biçimi aşağıdakilerden hangisidir?", dogru, yanlis,
                          ["Ek, son ünlüye göre -da/-de, son ünsüz sertse -ta/-te olur.", f"{k} → {dogru}."], r)
    if f == 2:
        k = r.choice(KOK_DE)
        dogru = ek_ci(k)
        yanlis = [k + x for x in ("cı", "ci", "cu", "cü", "çı", "çi", "çu", "çü") if k + x != dogru]
        return metin_soru(f"\"{k}\" sözcüğüne meslek ya da ilgi bildiren -ci eki getirildiğinde doğru yazım hangisidir?", dogru, yanlis,
                          ["Ek, son ünlüye göre ı/i/u/ü; sert ünsüzden sonra ç ile başlar.", f"{k} → {dogru}."], r)
    if f in (3, 4):
        if f == 3:
            d = r.choice(YUMUSAR)
            y = r.sample(YUMUSAMAZ, 4)
            soru = "Aşağıdakilerin hangisinde ünsüz yumuşaması vardır?"
        else:
            d = r.choice(YUMUSAMAZ)
            y = r.sample(YUMUSAR, 4)
            soru = "Aşağıdakilerin hangisinde ünsüz yumuşaması yoktur?"
        f_ = lambda p: f"{p[0]} → {p[1]}"
        return metin_soru(soru, f_(d), [f_(x) for x in y], ["Ünsüz yumuşamasında p, ç, t, k ünsüzleri ünlüyle başlayan ek alınca b, c, d, ğ olur.", f"{f_(d)}."], r)
    if f in (5, 6):
        if f == 5:
            d, y, soru = r.choice(DUSER), r.sample(DUSMEZ, 4), "Aşağıdakilerin hangisinde ünlü düşmesi vardır?"
        else:
            d, y, soru = r.choice(DUSMEZ), r.sample(DUSER, 4), "Aşağıdakilerin hangisinde ünlü düşmesi yoktur?"
        f_ = lambda p: f"{p[0]} → {p[1]}"
        return metin_soru(soru, f_(d), [f_(x) for x in y], ["Ünlü düşmesinde ikinci hecedeki dar ünlü, ünlüyle başlayan ek alınca düşer.", f"{f_(d)}."], r)
    if f == 7:
        fi = r.choice(DARALAN)
        d = f"{fi}- → {daralt(fi)}"
        y = [f"{a}- → {b}" for a, b in r.sample(DARALMAYAN, 4)]
        return metin_soru("Aşağıdakilerin hangisinde ünlü daralması vardır?", d, y, ["a, e ile biten fiillere -yor eki gelince bu ünlüler daralır.", f"{d}."], r)
    if f == 8:
        a, b = r.choice(YANLIS)
        dogrular = [y for x, y in YANLIS if y != b]
        return metin_soru("Aşağıdaki sözcüklerden hangisinin yazımı yanlıştır?", a, r.sample(dogrular, 6), [f"Doğru yazım: {b}."], r)
    a, b = r.choice(YANLIS)
    yanlislar = [x for x, y in YANLIS if y != b]
    return metin_soru("Aşağıdaki sözcüklerden hangisinin yazımı doğrudur?", b, r.sample(yanlislar, 6), [f"{b} doğru yazımdır; diğerleri yazım yanlışı içerir."], r)


NESNEL = ["Ankara, Türkiye'nin başkentidir.", "Su, deniz seviyesinde 100 °C'de kaynar.", "Kütüphane hafta içi saat 09.00'da açılır.", "Bu kitap on iki bölümden oluşuyor.",
          "Toplantıya yirmi kişi katıldı.", "Türkiye'nin en uzun nehri Kızılırmak'tır.", "Roman 1922 yılında yayımlandı.", "Bir yılda on iki ay vardır.",
          "Okulumuzun bahçesinde üç çınar ağacı var.", "Tren saat 18.30'da kalkacak.", "Şair bu kitabında otuz şiire yer vermiş.", "Sınav iki oturum hâlinde yapılacak."]
OZNEL = ["Bu kitap okuduğum en etkileyici eser.", "İlkbahar yılın en güzel mevsimidir.", "Onun şiirleri insanın içini ısıtıyor.", "Bu şehirde yaşamak çok sıkıcı.",
         "Filmin sonu bence gereksiz uzatılmış.", "En lezzetli yemek annemin pişirdiğidir.", "Romanın dili oldukça sürükleyici.", "Bu tablo bana huzur veriyor.",
         "Şarkının ezgisi çok hüzünlü.", "Deniz kenarında oturmak kadar güzel bir şey yok.", "Yazarın üslubu son derece akıcı.", "Bu oyun izlenmeye değmez."]


@K.aile(kod="9.4", sinif=9, unite="Metin Türleri", kazanim="Nesnel ve öznel anlatım", formlar=3)
def nesnel_oznel(r, f):
    if f == 0:
        d = r.choice(NESNEL)
        return metin_soru("Aşağıdaki cümlelerin hangisinde nesnel bir yargı vardır?", d, r.sample(OZNEL, 6), ["Nesnel yargılar kanıtlanabilir, kişiden kişiye değişmez.", f"\"{d}\" doğrulanabilir bir bilgidir."], r)
    if f == 1:
        d = r.choice(OZNEL)
        return metin_soru("Aşağıdaki cümlelerin hangisinde öznel bir yargı vardır?", d, r.sample(NESNEL, 6), ["Öznel yargılar kişisel görüş ve duygu bildirir.", f"\"{d}\" kişisel bir değerlendirmedir."], r)
    n_oz = r.randint(0, 4)
    sec = r.sample(OZNEL, n_oz) + r.sample(NESNEL, 4 - n_oz)
    r.shuffle(sec)
    return Soru("Aşağıdaki cümlelerden kaç tanesi öznel bir yargı içerir?\n" + "\n".join(f"{i}. {c}" for i, c in enumerate(sec, 1)), n_oz, [],
                ["Kişisel görüş bildiren cümleler özneldir."] + [f"{i}. {'öznel' if c in OZNEL else 'nesnel'}" for i, c in enumerate(sec, 1)], f"${n_oz}$",
                secenekler=[0, 1, 2, 3, 4], bicim=lambda t: m(str(t)), sirali=False)
