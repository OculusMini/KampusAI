"""Uzman sistemi (edb) — Dil ve şiir becerileri: kodla doğrulanan, ADIM ADIM çözümlü aileler.

100K'da bu beceriler kısa çözümlerle ve küçük sözcük/dize havuzlarıyla vardı; eğitim sonrası sınavda hece sayma,
ünlü uyumu ve uyak düzeni soruları yine yanlış çıktı. Burada her çözüm heceleri ve ünlüleri tek tek gösterir.
"""
from cekirdek import Soru, m
from kayit import Kayit
from .ortak import kontrol
from .turkce import buyuk_uyum, kucuk_uyum, unluler, buyuk_bas

KAYIT = Kayit("edebiyat", "EDB")
K = KAYIT

UNLU = "aeıioöuüâîû"
KALIN_U, INCE_U = set("aıouâû"), set("eiöüî")


def hecele(sozcuk: str) -> list:
    """Türkçe heceleme: iki ünlü arasındaki ünsüzlerin sonuncusu sonraki heceye geçer."""
    s = sozcuk.lower()
    ui = [i for i, c in enumerate(s) if c in UNLU]
    kontrol(len(ui) >= 1)
    sinir = []
    for a, b in zip(ui, ui[1:]):
        sinir.append(b if b == a + 1 else b - 1)
    parca, bas_ = [], 0
    for x in sinir:
        parca.append(sozcuk[bas_:x])
        bas_ = x
    parca.append(sozcuk[bas_:])
    return parca


def dize_hecele(dize: str):
    kelimeler = [w.strip(".,;:!?\"'") for w in dize.split()]
    hece = [hecele(w) for w in kelimeler if w]
    return " / ".join("-".join(h) for h in hece), sum(len(h) for h in hece)


SOZCUK = """armut kapı çiçek kalem kitap otobüs elma defter kardeş pencere bardak yıldız masa silgi saat kanepe anne dünya orman sabah akşam güneş
toprak insan doktor kuzu börek gözlük sokak bulut ayakkabı televizyon radyo şeker limon domates kahve çocuk öğretmen bilgisayar telefon yağmur deniz
tavuk ekmek gömlek fırın pamuk uzun büyük küçük güzel kolay sevgi mektup otomobil kardeşlik ödev arkadaş bahçe çanta tarla köprü ırmak göl dağ
ova yayla köylü kasaba şehir mahalle sokaklar komşu misafir sofra çorba pilav yoğurt peynir zeytin üzüm kiraz karpuz kavun portakal mandalina
salkım fidan yaprak budak çınar söğüt kavak lale menekşe papatya gelincik sümbül nergis karanfil bülbül kırlangıç leylek serçe kartal güvercin
kelebek arı karınca balık yunus ahtapot kaplumbağa tavşan sincap tilki ayı kurt kuzucuk oyuncak salıncak kaydırak bisiklet uçurtma misket
kalemlik okul sınıf tahta tebeşir sözlük ansiklopedi gazete dergi roman öykü şiir masal destan türkü mani ninni bilmece tekerleme atasözü
yolculuk istasyon tren vapur uçak liman gemi kaptan denizci balıkçı fırıncı terzi berber kasap marangoz demirci çiftçi çoban hemşire mühendis
sabahleyin akşamüstü gündüz gecelik haftalık yıllık bayram düğün nişan misafirlik hasret özlem umut sevinç hüzün korku cesaret merak heyecan
kahraman yolcu gezgin şair yazar ressam müzisyen heykeltıraş mimar kütüphane müze tiyatro sinema konser sergi festival yarışma oyun""".split()
SOZCUK = list(dict.fromkeys(w for w in SOZCUK if len(unluler(w)) >= 1))

# Özgün dizeler (telifsiz; ölçüyü kod hesaplar)
DIZE = """Sabah olur gün doğar
Gece yarısı ay doğdu
Dağlar kara bürünmüş
Irmak akar durmadan
Bir çocuk gülüyor bahçede
Sessiz bir akşam iner köye
Rüzgâr çalar kapıyı
Bulutlar geçer başımızdan
Yağmur damlası cama vurdu
Bekledim seni yıllarca
Toprak kokusu doldu odaya
Bahar geldi bağlara
Kuşlar uçar dallardan
Yollar uzar gider
Gönlüm sana yandı
Elleri soğuk kaldı
Deniz mavi gök mavi
Pencereden bakan yaşlı kadın
Ağaçların gölgesinde oturduk
Güneş batarken deniz kızardı
Bir yol gider ovadan aşağı
Sılaya dönmek ister bu gönül
Uzak dağların ardında bir köy
Kırlarda koşan çocuklar şen
Ay ışığı vurdu suya
Çeşme başında bir kız
Kervan geçer yollardan
Kar yağar dağ başına
Ninni söyler anneler
Çoban kaval çalar yaylada
Bir mektup geldi uzaktan
Yıllar geçti sen gelmedin
Gurbet elde yalnız kaldım
Sevda yükü ağır gelir
Bülbül öter gül dalında
Sabah yeli eser serin
Göç yolunda yorgun develer
Köyümüzün yolu dardır
Değirmen döner su ile
Harman yerinde toz duman
Ilık bir rüzgâr esiyor
Martılar uçar limanda
Gemiler gider uzağa
Fener yanar gece boyu
Kumsalda izler kalmış
Dalgalar vurur kayalara
Akşam çökünce sokaklara
Lambalar yanar birer birer
Bir türkü düştü dilime
Saz çalınır düğünlerde
Halay çeker gençler
Davul zurna çalar meydanda
Ekin biçer orakçılar
Tarlada sarı başaklar
Bağbozumu geldi yine
Üzüm salkımları ağır
Kış gelince odun yanar
Ocak başında masallar
Nenem anlatır eskiyi
Duvarda eski bir saat
Zaman akar sessizce
Kitaplar dolu raflarda
Okul yolu çamurlu
Tebeşir tozu sınıfta
Öğretmen yazar tahtaya
Zil çaldı bahçe doldu
Top peşinde koşar çocuklar
Bir uçurtma gökyüzünde
İpini tutar küçük el
Dere boyu söğütler
Söğüt dalı suya eğik
Kavaklar sıralanmış yola
Lale açtı bahçemizde
Menekşe kokar baharda
Gelincikler kırmızı kırda
Papatya topladık sabah
Arılar bal yapar petekte
Kelebek konar çiçeğe
Karınca taşır yükünü
Yolcu yolunda gerek
Han duvarında eski yazılar
Gece boyu yol aldık
Şafak sökerken vardık köye
Sevinçle açtım kapıyı
Hasretim bitmez seninle
Ümidim var yarına
Gözlerim yolları gözler
Bir selam yolla bana
Dost eli sıcak olur
Komşu kapısı açık
Sofrada sıcak çorba
Ekmek kokar fırından
Pazar yeri kalabalık
Satıcılar bağırır durmadan
Liman şehri uyanır erken
Vapur düdüğü uzaktan
Köprü altından sular akar
Taş köprü yüz yıllık
Kale burcunda bayrak
Bayrak dalgalanır göklerde
Vatan toprağı kutsal
Şehitler yatar bu tepede
Atlar koşar ovada
Toz kalkar nal sesinden
Ormanda kuş sesleri
Çam ağacı yeşil her mevsim
Yayla yolu çiçek açmış
Bulutlar iner vadiye
Sis kaplar sabah göl yüzünü
Göl kıyısında bir sandal""".strip().split("\n")


def _yanlis_hecele(sozcuk, r):
    """Yanlış heceleme çeldiricisi: bir sınırı bir harf kaydır."""
    h = hecele(sozcuk)
    kontrol(len(h) >= 2)
    i = r.randrange(len(h) - 1)
    a, b = h[i], h[i + 1]
    if r.random() < 0.5 and len(a) >= 2:
        a, b = a[:-1], a[-1] + b
    elif len(b) >= 2:
        a, b = a + b[0], b[1:]
    else:
        a, b = a[:-1], a[-1] + b
    y = h[:i] + [a, b] + h[i + 2:]
    kontrol(all(y) and y != h)
    return "-".join(y)


def _unlu_satiri(s):
    u = unluler(s)
    return f"{s}: " + ", ".join(f"{x} ({'kalın' if x in KALIN_U else 'ince'})" for x in u)


@K.aile(kod="9.2", sinif=9, unite="Dil Bilgisi", kazanim="Hece bilgisi (adım adım)", formlar=4)
def hece_adim(r, f):
    if f == 0:
        s = r.choice(SOZCUK)
        h = hecele(s)
        v = len(h)
        return Soru(f"\"{s}\" sözcüğü kaç heceden oluşur?", v, [],
                    ["Türkçede her hecede yalnızca bir ünlü bulunur; bu yüzden ünlüleri bulup sözcüğü hecelerine ayırırız.",
                     f"Ünlüler: {', '.join(unluler(s))} → {len(unluler(s))} ünlü.",
                     f"Heceleme: {'-'.join(h)}.",
                     f"Hece sayısı: ${v}$."], f"${v}$ hece",
                    secenekler=[v] + [x for x in range(1, 8) if x != v][:4], bicim=lambda t: m(str(t)), sirali=False)
    if f == 1:
        s = r.choice([w for w in SOZCUK if len(hecele(w)) >= 3])
        dogru = "-".join(hecele(s))
        yanlis = list(dict.fromkeys(_yanlis_hecele(s, r) for _ in range(30)))
        kontrol(len(yanlis) >= 4)
        return Soru(f"\"{s}\" sözcüğünün hecelerine doğru ayrılmış biçimi aşağıdakilerden hangisidir?", cozum=[
            "Kural: İki ünlü arasındaki tek ünsüz sonraki heceye geçer; iki ya da daha fazla ünsüz varsa yalnızca sonuncusu sonraki heceye geçer.",
            f"Ünlüler: {', '.join(unluler(s))}.", f"Ayırma: {dogru}."], sonuc=dogru, dogru=dogru,
            secenekler=[dogru] + r.sample(yanlis, 4), bicim=lambda t: t, sirali=False)
    hedef = r.choice([2, 3, 4])
    havuz_d = [w for w in SOZCUK if len(hecele(w)) == hedef]
    havuz_y = [w for w in SOZCUK if len(hecele(w)) != hedef]
    d = r.choice(havuz_d)
    y = r.sample(havuz_y, 4)
    if f == 2:
        cozum = ["Her sözcüğün ünlüleri sayılır; ünlü sayısı hece sayısına eşittir."] + \
                [f"{w}: {'-'.join(hecele(w))} → {len(hecele(w))} hece" for w in [d] + y]
        return Soru(f"Aşağıdaki sözcüklerden hangisi {hedef} hecelidir?", cozum=cozum, sonuc=d, dogru=d,
                    secenekler=[d] + y, bicim=lambda t: t, sirali=False)
    # f == 3: hece sayısı diğerlerinden farklı olan
    ayni = r.sample([w for w in SOZCUK if len(hecele(w)) == len(hecele(y[0]))], 4)
    farkli = r.choice([w for w in SOZCUK if len(hecele(w)) != len(hecele(ayni[0]))])
    cozum = ["Her sözcük hecelerine ayrılır:"] + [f"{w}: {'-'.join(hecele(w))} → {len(hecele(w))} hece" for w in ayni + [farkli]] + \
            [f"Yalnızca \"{farkli}\" sözcüğünün hece sayısı farklıdır."]
    return Soru("Aşağıdaki sözcüklerden hangisinin hece sayısı diğerlerinden farklıdır?", cozum=cozum, sonuc=farkli, dogru=farkli,
                secenekler=[farkli] + ayni, bicim=lambda t: t, sirali=False)


@K.aile(kod="9.3", sinif=9, unite="Şiir", kazanim="Hece ölçüsü (adım adım)", formlar=4, sekil=(3,))
def olcu_adim(r, f):
    if f in (0, 3):
        d = r.choice(DIZE)
        hece_m, v = dize_hecele(d)
        so = Soru(f"\"{d}\" dizesi kaçlı hece ölçüsüyle yazılmıştır?" if f == 0 else "Görseldeki dize kaçlı hece ölçüsüyle yazılmıştır?", v, [],
                  ["Hece ölçüsünde dizedeki heceler tek tek sayılır; her hecede bir ünlü vardır.",
                   f"Heceleme: {hece_m}.", f"Toplam hece: ${v}$ → ${v}$'li hece ölçüsü."], f"${v}$'li hece ölçüsü",
                  secenekler=[v] + [x for x in range(5, 13) if x != v][:4], bicim=lambda t: m(str(t)) + "'li", sirali=False)
        if f == 3:
            so.sekil = ("tablo", dict(basliklar=["Dize"], satirlar=[[d]]))
            so.verilenler = f"Dize: {d}"
        return so
    if f == 1:
        sayim = {d: dize_hecele(d)[1] for d in DIZE}
        hedef = r.choice(sorted({v for v in sayim.values() if list(sayim.values()).count(v) >= 2}))
        dd = r.choice([d for d, v in sayim.items() if v == hedef])
        yy = r.sample([d for d, v in sayim.items() if v != hedef], 4)
        cozum = ["Her dizenin heceleri sayılır:"] + [f"\"{x}\": {dize_hecele(x)[0]} → {sayim[x]} hece" for x in [dd] + yy]
        return Soru(f"Aşağıdaki dizelerden hangisi {hedef}'li hece ölçüsüyle yazılmıştır?", cozum=cozum, sonuc=dd, dogru=dd,
                    secenekler=[dd] + yy, bicim=lambda t: t, sirali=False)
    # f == 2: dört dizelik bent
    sayim = {d: dize_hecele(d)[1] for d in DIZE}
    olasi = [v for v in set(sayim.values()) if list(sayim.values()).count(v) >= 4]
    kontrol(olasi)
    v = r.choice(sorted(olasi))
    bent = r.sample([d for d, x in sayim.items() if x == v], 4)
    return Soru("Aşağıdaki dörtlük kaçlı hece ölçüsüyle yazılmıştır?\n\n" + "\n".join(bent), v, [],
                ["Dörtlükteki dizelerin heceleri ayrı ayrı sayılır:"] + [f"{dize_hecele(x)[0]} → {v} hece" for x in bent] +
                [f"Bütün dizeler ${v}$ heceli → ${v}$'li hece ölçüsü."], f"${v}$'li hece ölçüsü",
                secenekler=[v] + [x for x in range(5, 13) if x != v][:4], bicim=lambda t: m(str(t)) + "'li", sirali=False)


@K.aile(kod="9.2", sinif=9, unite="Dil Bilgisi", kazanim="Ünlü uyumları (adım adım)", formlar=4)
def unlu_adim(r, f):
    cok = [w for w in SOZCUK if len(unluler(w)) >= 2]
    if f in (0, 1):
        fn, tur, kural = buyuk_uyum, "büyük ünlü uyumu", "bir sözcükteki ünlülerin hepsi kalın (a, ı, o, u) ya da hepsi ince (e, i, ö, ü) olmalıdır"
    else:
        fn, tur, kural = kucuk_uyum, "küçük ünlü uyumu", "düz ünlüden (a, e, ı, i) sonra düz ünlü; yuvarlak ünlüden (o, ö, u, ü) sonra düz-geniş (a, e) ya da dar-yuvarlak (u, ü) ünlü gelmelidir"
    uyan = [w for w in cok if fn(w)]
    uymayan = [w for w in cok if not fn(w)]
    if f in (0, 2):
        d, y = r.choice(uyan), r.sample(uymayan, 4)
        soru = f"Aşağıdaki sözcüklerden hangisi {tur} kuralına uyar?"
    else:
        d, y = r.choice(uymayan), r.sample(uyan, 4)
        soru = f"Aşağıdaki sözcüklerden hangisi {tur} kuralına uymaz?"
    cozum = [f"Kural: {kural}.", "Her seçeneğin ünlüleri incelenir:"]
    for w in [d] + y:
        cozum.append(_unlu_satiri(w) + f" → {'uyar' if fn(w) else 'uymaz'}")
    return Soru(soru, cozum=cozum, sonuc=buyuk_bas(d), dogru=buyuk_bas(d),
                secenekler=[buyuk_bas(x) for x in [d] + y], bicim=lambda t: t, sirali=False)
