"""Din Kültürü — kodla hesaplanan aileler: zekât, namaz rekâtları, siyer kronolojisi."""
from fractions import Fraction as F

from cekirdek import Soru, m, sayi
from .din import KAYIT as K
from .ortak import kontrol


def tl(x):
    return f"{int(x):,}".replace(",", ".")


@K.aile(kod="9.2", sinif=9, unite="İbadetler", kazanim="Zekât ve hesaplanması", formlar=4)
def zekat(r, f):
    X = r.randint(2, 200) * 4000
    z = X // 40
    if f in (0, 1):
        soru = (f"Nisap miktarını aşan ve üzerinden bir yıl geçmiş {tl(X)} TL birikimi olan bir kişi kırkta bir oranında zekât verecektir. Vermesi gereken zekât kaç TL'dir?" if f == 0 else
                f"Zekât, nisabı aşan paranın kırkta biri olarak hesaplanır. {tl(X)} TL için ödenecek zekât miktarı kaç TL'dir?")
        return Soru(soru, z, [z * 10, X // 4, X // 100, z * 2], ["Zekât oranı kırkta birdir (%2,5).", f"${tl(X)} \\div 40 = {tl(z)}$ TL."], f"${tl(z)}$ TL",
                    bicim=lambda t: m(tl(t)) + " TL")
    if f == 2:
        return Soru(f"{tl(X)} TL'lik nisabı aşmış birikiminin zekâtını kırkta bir oranında veren kişinin elinde kaç TL kalır?", X - z, [X - z * 2, z, X - X // 10, X - X // 100],
                    [f"Zekât: ${tl(X)} \\div 40 = {tl(z)}$ TL.", f"Kalan: ${tl(X)} - {tl(z)} = {tl(X - z)}$ TL."], f"${tl(X - z)}$ TL", bicim=lambda t: m(tl(t)) + " TL")
    return Soru(f"Bir kişi zekât olarak {tl(z)} TL vermiştir. Kırkta bir oranı uygulandığına göre zekâta tabi birikimi kaç TL'dir?", X, [z * 4, z * 100, X // 2, X * 2],
                [f"Birikim $= {tl(z)} \\cdot 40 = {tl(X)}$ TL."], f"${tl(X)}$ TL", bicim=lambda t: m(tl(t)) + " TL")


NAMAZ = {"Sabah": dict(ilk_sunnet=2, farz=2, son_sunnet=0, vitir=0), "Öğle": dict(ilk_sunnet=4, farz=4, son_sunnet=2, vitir=0),
         "İkindi": dict(ilk_sunnet=4, farz=4, son_sunnet=0, vitir=0), "Akşam": dict(ilk_sunnet=0, farz=3, son_sunnet=2, vitir=0),
         "Yatsı": dict(ilk_sunnet=4, farz=4, son_sunnet=2, vitir=3)}


@K.aile(kod="9.2", sinif=9, unite="İbadetler", kazanim="Namaz vakitleri ve rekât sayıları", formlar=4, sekil=(3,))
def rekat(r, f):
    vakit = r.choice(list(NAMAZ))
    n = NAMAZ[vakit]
    if f == 0:
        v = n["farz"]
        return Soru(f"{vakit} namazının farzı kaç rekâttır?", v, [], [f"{vakit} namazının farzı ${v}$ rekâttır."], f"${v}$", secenekler=[2, 3, 4, 5, 6], bicim=lambda t: m(str(t)), sirali=False)
    if f == 1:
        v = sum(n.values())
        return Soru(f"Hanefi mezhebine göre {vakit} namazı sünnetleri{' ve vitir' if n['vitir'] else ''} ile birlikte toplam kaç rekâttır?", v, [],
                    [f"{vakit}: ilk sünnet {n['ilk_sunnet']}, farz {n['farz']}, son sünnet {n['son_sunnet']}" + (f", vitir {n['vitir']}" if n['vitir'] else "") + ".", f"Toplam ${v}$ rekât."], f"${v}$",
                    secenekler=[v] + [x for x in (4, 5, 6, 7, 8, 10, 12, 13) if x != v][:4], bicim=lambda t: m(str(t)), sirali=False)
    if f == 2:
        sec = r.sample(list(NAMAZ), r.randint(2, 4))
        v = sum(NAMAZ[s]["farz"] for s in sec)
        return Soru(f"{', '.join(sec[:-1])} ve {sec[-1]} namazlarının farzları toplam kaç rekâttır?", v, [v - 1, v + 1, v + 2, v - 2], [" + ".join(f"{s} {NAMAZ[s]['farz']}" for s in sec) + f" = {v}."], f"${v}$")
    sec = r.sample(list(NAMAZ), r.randint(2, 4))
    tur = r.choice(["farz", "ilk_sunnet"])
    ad = {"farz": "farz", "ilk_sunnet": "ilk sünnet"}[tur]
    v = sum(NAMAZ[s][tur] for s in sec)
    sek = ("tablo", dict(basliklar=["Vakit", "İlk sünnet", "Farz", "Son sünnet"], satirlar=[[s, NAMAZ[s]["ilk_sunnet"] or "—", NAMAZ[s]["farz"], NAMAZ[s]["son_sunnet"] or "—"] for s in NAMAZ]))
    return Soru(f"Tabloda beş vakit namazın rekât sayıları verilmiştir. {', '.join(sec)} namazlarının {ad} rekâtlarının toplamı kaçtır?", v, [v + 2, v - 2 if v > 2 else v + 3, v + 4, v + 1],
                [" + ".join(f"{s} {NAMAZ[s][tur]}" for s in sec) + f" = {v}."], f"${v}$", sekil=sek, verilenler="Tablo: sabah 2+2, öğle 4+4+2, ikindi 4+4, akşam 3+2, yatsı 4+4+2.")


OLAY = [("Hz. Muhammed'in doğumu", 571), ("ilk vahyin gelişi", 610), ("Habeşistan'a ilk hicret", 615), ("Medine'ye hicret", 622), ("Bedir Savaşı", 624),
        ("Uhud Savaşı", 625), ("Hendek Savaşı", 627), ("Hudeybiye Antlaşması", 628), ("Mekke'nin fethi", 630), ("Veda Haccı", 632)]


@K.aile(kod="10.2", sinif=10, unite="Hz. Muhammed'in Hayatı", kazanim="Siyer kronolojisi", formlar=3)
def kronoloji(r, f):
    (a, ya), (b, yb) = sorted(r.sample(OLAY, 2), key=lambda x: x[1])
    kontrol(ya != yb)
    if f == 0:
        v = yb - ya
        return Soru(f"{a[0].upper() + a[1:]} ({ya}) ile {b} ({yb}) arasında kaç yıl vardır?", v, [v + 1, v - 1 if v > 1 else v + 2, v + 2, v * 2], [f"${yb} - {ya} = {v}$."], f"${v}$")
    if f == 1:
        sec = r.sample(OLAY, 5)
        d = min(sec, key=lambda x: x[1])[0]
        kontrol(sorted(x[1] for x in sec)[0] != sorted(x[1] for x in sec)[1])
        return Soru("Aşağıdaki olaylardan hangisi diğerlerinden önce gerçekleşmiştir?", cozum=[", ".join(f"{x[0]}: {x[1]}" for x in sorted(sec, key=lambda x: x[1])) + "."], sonuc=d[0].upper() + d[1:],
                    dogru=d[0].upper() + d[1:], secenekler=[x[0][0].upper() + x[0][1:] for x in sec], bicim=lambda t: t, sirali=False)
    sec = r.sample(OLAY, 5)
    d = max(sec, key=lambda x: x[1])[0]
    kontrol(sorted(x[1] for x in sec)[-1] != sorted(x[1] for x in sec)[-2])
    return Soru("Aşağıdaki olaylardan hangisi en son gerçekleşmiştir?", cozum=[", ".join(f"{x[0]}: {x[1]}" for x in sorted(sec, key=lambda x: x[1])) + "."], sonuc=d[0].upper() + d[1:],
                dogru=d[0].upper() + d[1:], secenekler=[x[0][0].upper() + x[0][1:] for x in sec], bicim=lambda t: t, sirali=False)
