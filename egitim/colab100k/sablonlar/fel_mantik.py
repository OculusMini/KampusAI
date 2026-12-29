"""Felsefe — kodla doğrulanan mantık aileleri: önerme türleri, karşıolum karesi, doğruluk tabloları, kıyas geçerliliği."""
import itertools

from cekirdek import Soru, m
from .fel import KAYIT as K
from .ortak import kontrol

# (çoğul özne, tekil özne, yüklem-olumlu, yüklem-olumsuz)
TERIM = [("öğrenciler", "öğrenci", "çalışkandır", "çalışkan değildir"), ("insanlar", "insan", "ölümlüdür", "ölümlü değildir"),
         ("kuşlar", "kuş", "renklidir", "renkli değildir"), ("çiçekler", "çiçek", "kokuludur", "kokulu değildir"),
         ("kediler", "kedi", "siyahtır", "siyah değildir"), ("kitaplar", "kitap", "kalındır", "kalın değildir"),
         ("ağaçlar", "ağaç", "yaşlıdır", "yaşlı değildir"), ("dağlar", "dağ", "yüksektir", "yüksek değildir"),
         ("şehirler", "şehir", "kalabalıktır", "kalabalık değildir"), ("sporcular", "sporcu", "dayanıklıdır", "dayanıklı değildir"),
         ("meyveler", "meyve", "tatlıdır", "tatlı değildir"), ("sanatçılar", "sanatçı", "yaratıcıdır", "yaratıcı değildir")]
TUR = {"A": "Tümel olumlu", "E": "Tümel olumsuz", "I": "Tikel olumlu", "O": "Tikel olumsuz"}


def cumle(t, tur):
    cog, tek, ol, olz = t
    return {"A": f"Bütün {cog} {ol}.", "E": f"Hiçbir {tek} {olz}.", "I": f"Bazı {cog} {ol}.", "O": f"Bazı {cog} {olz}."}[tur]


CELISIK = {"A": "O", "O": "A", "E": "I", "I": "E"}
# Karşıolum karesi: (bilinen tür, değeri) → diğer türlerin değeri (True/False/None=belirsiz)
KARE = {("A", True): {"E": False, "I": True, "O": False}, ("A", False): {"O": True, "E": None, "I": None},
        ("E", True): {"A": False, "I": False, "O": True}, ("E", False): {"I": True, "A": None, "O": None},
        ("I", True): {"E": False, "A": None, "O": None}, ("I", False): {"E": True, "A": False, "O": True},
        ("O", True): {"A": False, "E": None, "I": None}, ("O", False): {"A": True, "E": False, "I": True}}
DEG = {True: "Doğrudur", False: "Yanlıştır", None: "Doğruluk değeri belirlenemez"}


@K.aile(kod="11.2", sinif=11, unite="Mantık", kazanim="Önermelerin nicelik ve nitelik bakımından türleri; karşıolum karesi", formlar=6)
def onerme(r, f):
    t = r.choice(TERIM)
    tur = r.choice("AEIO")
    c = cumle(t, tur)
    if f in (0, 1):
        soru = f"\"{c}\" önermesi nicelik ve nitelik bakımından hangi türdendir?" if f == 0 else f"\"{c}\" önermesinin türü aşağıdakilerden hangisidir?"
        return Soru(soru, cozum=["\"Bütün\" ve \"hiçbir\" tümel, \"bazı\" tikel niceliği; olumsuzluk niteliği gösterir.", f"Tür: {TUR[tur]}."], sonuc=TUR[tur], dogru=TUR[tur],
                    secenekler=list(TUR.values()) + ["Tekil olumlu"], bicim=lambda x: x, sirali=False)
    if f == 2:
        hedef = r.choice("AEIO")
        terimler = r.sample(TERIM, 5)
        turler = [hedef] + r.sample([x for x in "AEIO" if x != hedef] * 2, 4)
        sec = [cumle(tt, tu) for tt, tu in zip(terimler, turler)]
        return Soru(f"Aşağıdaki önermelerden hangisi {TUR[hedef].lower()} bir önermedir?", cozum=[f"{sec[0]} → {TUR[hedef].lower()}."], sonuc=sec[0], dogru=sec[0],
                    secenekler=sec, bicim=lambda x: x, sirali=False)
    if f == 3:
        d = cumle(t, CELISIK[tur])
        y = [cumle(t, x) for x in "AEIO" if x != CELISIK[tur]] + [cumle(r.choice([x for x in TERIM if x != t]), CELISIK[tur])]
        return Soru(f"\"{c}\" önermesinin çelişiği aşağıdakilerden hangisidir?", cozum=["Çelişik önermeler hem nicelik hem nitelik bakımından farklıdır (A–O, E–I).", f"Çelişiği: {d}"],
                    sonuc=d, dogru=d, secenekler=[d] + y, bicim=lambda x: x, sirali=False)
    deger = r.random() < 0.5
    hedef = r.choice([x for x in "AEIO" if x != tur])
    sonuc = KARE[(tur, deger)][hedef]
    d = DEG[sonuc]
    secen = list(DEG.values()) + ["Hem doğru hem yanlıştır", "Anlamsızdır"]
    soru = (f"\"{c}\" önermesi {'doğru' if deger else 'yanlış'} ise \"{cumle(t, hedef)}\" önermesi için ne söylenebilir?" if f == 4 else
            f"Karşıolum karesine göre \"{c}\" önermesinin {'doğru' if deger else 'yanlış'} olduğu biliniyorsa \"{cumle(t, hedef)}\" önermesinin doğruluk değeri nedir?")
    return Soru(soru, cozum=[f"{TUR[tur]} önerme {'doğru' if deger else 'yanlış'}; {TUR[hedef].lower()} önermenin değeri: {d.lower()}."], sonuc=d, dogru=d, secenekler=secen, bicim=lambda x: x, sirali=False)


BAG = {"∧": ("ve", lambda p, q: p and q), "∨": ("veya", lambda p, q: p or q), "→": ("ise", lambda p, q: (not p) or q), "↔": ("ancak ve ancak", lambda p, q: p == q)}
DY = {True: "D", False: "Y"}


@K.aile(kod="11.2", sinif=11, unite="Mantık", kazanim="Sembolik mantık: bağlaçlar ve doğruluk tabloları", formlar=4, sekil=(3,))
def dogruluk(r, f):
    b = r.choice(list(BAG))
    ad, fn = BAG[b]
    if f in (0, 1):
        p, q = r.choice([True, False]), r.choice([True, False])
        neg = f == 1 and r.random() < 0.5
        v = fn(not p if neg else p, q)
        ifade = f"{'¬p' if neg else 'p'} {b} q"
        d = "Doğru" if v else "Yanlış"
        return Soru(f"p önermesi {'doğru' if p else 'yanlış'}, q önermesi {'doğru' if q else 'yanlış'} ise \"{ifade}\" bileşik önermesinin doğruluk değeri nedir?",
                    cozum=[f"{'¬p: ' + ('yanlış' if p else 'doğru') + '. ' if neg else ''}\"{b}\" ({ad}) bağlacının tablosu uygulanır.", f"Sonuç: {d.lower()}."], sonuc=d, dogru=d,
                    secenekler=["Doğru", "Yanlış", "Belirlenemez", "Hem doğru hem yanlış", "Anlamsız"], bicim=lambda x: x, sirali=False)
    if f == 2:
        durum = [(p, q) for p, q in itertools.product([True, False], repeat=2) if not fn(p, q)]
        hepsi = [f"p {'doğru' if p else 'yanlış'}, q {'doğru' if q else 'yanlış'}" for p, q in itertools.product([True, False], repeat=2)]
        kontrol(len(durum) == 1)
        d = f"p {'doğru' if durum[0][0] else 'yanlış'}, q {'doğru' if durum[0][1] else 'yanlış'}"
        return Soru(f"\"p {b} q\" bileşik önermesi hangi durumda yanlıştır?", cozum=[f"\"{b}\" ({ad}) bağlacı yalnızca {d} iken yanlış değer alır."], sonuc=d, dogru=d,
                    secenekler=hepsi + ["Hiçbir durumda"], bicim=lambda x: x, sirali=False)
    v = sum(1 for p, q in itertools.product([True, False], repeat=2) if fn(p, q))
    sek = ("tablo", dict(basliklar=["Satır", "p", "q"], satirlar=[[str(i), DY[p], DY[q]] for i, (p, q) in enumerate(itertools.product([True, False], repeat=2), 1)]))
    return Soru(f"Tabloda p ve q önermelerinin alabileceği tüm değerler verilmiştir. \"p {b} q\" ({ad}) bileşik önermesi bu satırların kaçında doğrudur?", v, [],
                [f"\"{b}\" tablosu: " + ", ".join(f"{DY[p]}{DY[q]}→{DY[fn(p, q)]}" for p, q in itertools.product([True, False], repeat=2)) + ".", f"Doğru satır sayısı ${v}$."],
                f"${v}$", secenekler=[0, 1, 2, 3, 4], bicim=lambda x: m(str(x)), sirali=False, sekil=sek, verilenler="Satırlar: DD, DY, YD, YY.")


# Kıyas: terimler S, M, P; bölgeler 8 üyelik kombinasyonu; varlık yüklemi (tüm terimler boş değil)
BOLGE = list(itertools.product([0, 1], repeat=3))  # (S, M, P)
IDX = {"S": 0, "M": 1, "P": 2}


def dogru_mu(model, tur, x, y):
    i, j = IDX[x], IDX[y]
    if tur == "A":
        return not any(b[i] and not b[j] for b in model)
    if tur == "E":
        return not any(b[i] and b[j] for b in model)
    if tur == "I":
        return any(b[i] and b[j] for b in model)
    return any(b[i] and not b[j] for b in model)


MODELLER = []
for maske in range(1, 256):
    model = [b for k, b in enumerate(BOLGE) if maske >> k & 1]
    if all(any(b[t] for b in model) for t in range(3)):
        MODELLER.append(model)


def gecerli(o1, o2, s):
    for model in MODELLER:
        if dogru_mu(model, *o1) and dogru_mu(model, *o2) and not dogru_mu(model, *s):
            return False
    return True


def harf_cumle(tur, x, y):
    return {"A": f"Bütün {x}'ler {y}'dir.", "E": f"Hiçbir {x} {y} değildir.", "I": f"Bazı {x}'ler {y}'dir.", "O": f"Bazı {x}'ler {y} değildir."}[tur]


def kiyas_metin(o1, o2, s):
    return f"{harf_cumle(*o1)} {harf_cumle(*o2)} O hâlde {harf_cumle(*s)[0].lower() + harf_cumle(*s)[1:]}"


def rastgele_kiyas(r):
    o1 = (r.choice("AEIO"), *r.choice([("M", "P"), ("P", "M")]))
    o2 = (r.choice("AEIO"), *r.choice([("S", "M"), ("M", "S")]))
    s = (r.choice("AEIO"), "S", "P")
    return o1, o2, s


@K.aile(kod="11.2", sinif=11, unite="Mantık", kazanim="Kıyas ve geçerlilik", formlar=3)
def kiyas(r, f):
    gec, gecmez = set(), set()
    for _ in range(400):
        k = rastgele_kiyas(r)
        (gec if gecerli(*k) else gecmez).add(k)
    kontrol(len(gec) >= 4 and len(gecmez) >= 4)
    gec, gecmez = sorted(gec), sorted(gecmez)
    acik = "Geçerli bir kıyasta öncüller doğruyken sonuç yanlış olamaz (terimlerin boş olmadığı varsayılır)."
    if f == 0:
        d = r.choice(gec)
        y = r.sample(gecmez, 4)
        return Soru("Aşağıdaki kıyaslardan hangisi geçerlidir?", cozum=[acik, f"Geçerli: {kiyas_metin(*d)}"], sonuc=kiyas_metin(*d), dogru=kiyas_metin(*d),
                    secenekler=[kiyas_metin(*x) for x in [d] + y], bicim=lambda x: x, sirali=False)
    if f == 1:
        d = r.choice(gecmez)
        y = r.sample(gec, 4)
        return Soru("Aşağıdaki kıyaslardan hangisi geçersizdir?", cozum=[acik, f"Geçersiz: {kiyas_metin(*d)}"], sonuc=kiyas_metin(*d), dogru=kiyas_metin(*d),
                    secenekler=[kiyas_metin(*x) for x in [d] + y], bicim=lambda x: x, sirali=False)
    o1, o2, s = r.choice(gec)
    cikan = [t for t in "AEIO" if gecerli(o1, o2, (t, "S", "P"))]
    cikmayan = [t for t in "AEIO" if t not in cikan]
    kontrol(len(cikan) >= 1 and len(cikmayan) >= 2)
    d = harf_cumle(r.choice(cikan), "S", "P")
    y = [harf_cumle(t, "S", "P") for t in cikmayan] + [harf_cumle(t, "P", "S") for t in "AEIO" if not gecerli(o1, o2, (t, "P", "S"))]
    y = [x for x in dict.fromkeys(y) if x != d]
    kontrol(len(y) >= 4)
    return Soru(f"\"{harf_cumle(*o1)} {harf_cumle(*o2)}\" öncüllerinden aşağıdaki sonuçlardan hangisi zorunlu olarak çıkar?", cozum=[acik, f"Zorunlu sonuç: {d}"],
                sonuc=d, dogru=d, secenekler=[d] + r.sample(y, 4), bicim=lambda x: x, sirali=False)
