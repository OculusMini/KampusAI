"""İngilizce — görselli okuma aileleri (tablo, tarife, grafik, afiş). Tüm veriler rastgele üretilir; cevaplar kodla hesaplanır."""
from cekirdek import Soru, m
from .ing import KAYIT as K
from .ortak import kontrol


def sec(soru, dogru, yanlis, cozum, r, sekil, ver):
    y = [x for x in dict.fromkeys(yanlis) if x != dogru]
    kontrol(len(y) >= 4)
    return Soru(soru, cozum=cozum, sonuc=dogru, dogru=dogru, secenekler=[dogru] + r.sample(y, 4), bicim=lambda t: t, sirali=False, sekil=sekil, verilenler=ver)


def sayi_soru(soru, v, cozum, r, sekil, ver, adim=1, birim=""):
    secen = [v] + [x for x in dict.fromkeys([v + adim, v - adim, v + 2 * adim, v - 2 * adim, v + 3 * adim]) if x != v and x >= 0][:4]
    kontrol(len(secen) == 5)
    return Soru(soru, v, [], cozum, f"${v}${birim}", secenekler=secen, bicim=lambda t: m(str(t)) + birim, sirali=False, sekil=sekil, verilenler=ver)


def hhmm(t):
    return f"{t // 60:02d}:{t % 60:02d}"


@K.aile(kod="10.5", sinif=10, unite="Reading", kazanim="Reading timetables", formlar=4, sekil=(0, 1, 2, 3))
def tarife(r, f):
    tur = r.choice(["Bus", "Train"])
    yer = r.choice(["the city centre", "the airport", "the stadium", "the university", "the harbour"])
    hatlar = r.sample(range(3, 99), 5)
    satir = []
    for h in hatlar:
        kalk = r.randrange(7 * 60, 9 * 60, 5)
        sure = r.randrange(20, 75, 5)
        satir.append((str(h), kalk, kalk + sure, sure))
    kontrol(len({s[2] for s in satir}) == 5 and len({s[3] for s in satir}) == 5)
    sek = ("tablo", dict(basliklar=[tur, "Departs", f"Arrives ({yer.replace('the ', '').title()})"], satirlar=[[a, hhmm(b), hhmm(c)] for a, b, c, _ in satir]))
    ver = "; ".join(f"{tur} {a}: {hhmm(b)}–{hhmm(c)}" for a, b, c, _ in satir) + "."
    ad = lambda s: f"{tur} {s[0]}"
    if f == 0:
        d = min(satir, key=lambda s: s[2])
        return sec(f"Look at the timetable. Which {tur.lower()} arrives at {yer} first?", ad(d), [ad(s) for s in satir], [f"En erken varış: {hhmm(d[2])} ({ad(d)})."], r, sek, ver)
    if f == 1:
        d = max(satir, key=lambda s: s[3])
        return sec(f"According to the timetable, which {tur.lower()} has the longest journey?", ad(d), [ad(s) for s in satir],
                   [", ".join(f"{ad(s)}: {s[3]} dk" for s in satir) + "."], r, sek, ver)
    if f == 2:
        s = r.choice(satir)
        return sayi_soru(f"How many minutes does {ad(s)} take to get to {yer}?", s[3], [f"{hhmm(s[2])} − {hhmm(s[1])} = {s[3]} dakika."], r, sek, ver, adim=5, birim=" minutes")
    sinir = sorted(s[2] for s in satir)[r.randrange(1, 4)]
    uygun = [s for s in satir if s[2] <= sinir]
    d = max(uygun, key=lambda s: s[1])
    kontrol(sum(1 for s in uygun if s[1] == d[1]) == 1)
    return sec(f"You must be at {yer} by {hhmm(sinir)}. What is the latest {tur.lower()} you can take?", ad(d), [ad(s) for s in satir],
               [f"{hhmm(sinir)} veya önce varanlar: {', '.join(ad(s) for s in uygun)}; en geç kalkan {ad(d)} ({hhmm(d[1])})."], r, sek, ver)


URUN = [("Sandwich", 4), ("Orange juice", 3), ("Coffee", 2), ("Muffin", 3), ("Salad", 6), ("Soup", 5), ("Pizza slice", 4), ("Lemonade", 2), ("Cheesecake", 5), ("Tea", 1), ("Burger", 7), ("Water", 1)]


@K.aile(kod="9.4", sinif=9, unite="Reading", kazanim="Reading a price list", formlar=4, sekil=(0, 1, 2, 3))
def fiyat(r, f):
    sec_ = r.sample(URUN, 6)
    sec_ = [(a, p + r.choice([0, 1, 2])) for a, p in sec_]
    kontrol(len({p for _, p in sec_}) >= 4)
    para = r.choice(["£", "€"])
    sek = ("tablo", dict(basliklar=["Item", "Price"], satirlar=[[a, f"{para}{p}"] for a, p in sec_], baslik=r.choice(["Sunny Café", "Corner Snack Bar", "School Canteen"])))
    ver = "; ".join(f"{a} {para}{p}" for a, p in sec_) + "."
    if f == 0:
        iki = r.sample(sec_, 2)
        v = sum(p for _, p in iki)
        return sayi_soru(f"Look at the menu. How much do a {iki[0][0].lower()} and a {iki[1][0].lower()} cost in total? (in {para})", v,
                         [f"{iki[0][1]} + {iki[1][1]} = {v}."], r, sek, ver)
    if f == 1:
        enu = min(p for _, p in sec_)
        kontrol(sum(1 for _, p in sec_ if p == enu) == 1)
        d = next(a for a, p in sec_ if p == enu)
        return sec("Which item on the menu is the cheapest?", d, [a for a, _ in sec_], [f"En ucuz: {d} ({para}{enu})."], r, sek, ver)
    if f == 2:
        a, p = r.choice(sec_)
        adet = r.randint(2, 4)
        v = 20 - adet * p
        kontrol(v >= 0)
        return sayi_soru(f"You buy {adet} × {a.lower()} and pay with a {para}20 note. How much change do you get? (in {para})", v,
                         [f"{adet} × {p} = {adet * p}; 20 − {adet * p} = {v}."], r, sek, ver)
    x, y = r.sample(sec_, 2)
    kontrol(x[1] != y[1])
    if x[1] < y[1]:
        x, y = y, x
    return sayi_soru(f"How much more expensive is the {x[0].lower()} than the {y[0].lower()}? (in {para})", x[1] - y[1], [f"{x[1]} − {y[1]} = {x[1] - y[1]}."], r, sek, ver)


GUNLER = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
DURUM = ["sunny", "rainy", "cloudy", "windy", "snowy"]


@K.aile(kod="9.6", sinif=9, unite="Reading", kazanim="Reading a weather forecast", formlar=4, sekil=(0, 1, 2, 3))
def hava(r, f):
    bas = r.randrange(0, 3)
    gun = GUNLER[bas:bas + 5]
    kis = r.random() < 0.3
    sic = [r.randint(-3, 8) if kis else r.randint(12, 32) for _ in gun]
    dur = [r.choice(DURUM if kis else DURUM[:4]) for _ in gun]
    kontrol(len(set(sic)) == 5)
    sek = ("tablo", dict(basliklar=["Day", "Weather", "Temperature"], satirlar=[[g, d, f"{t} °C"] for g, d, t in zip(gun, dur, sic)], baslik="Weather forecast"))
    ver = "; ".join(f"{g}: {d}, {t} °C" for g, d, t in zip(gun, dur, sic)) + "."
    if f == 0:
        d = gun[sic.index(max(sic))]
        return sec("According to the forecast, which day will be the warmest?", d, gun + [g for g in GUNLER if g not in gun], [f"En yüksek sıcaklık: {max(sic)} °C ({d})."], r, sek, ver)
    if f == 1:
        d = gun[sic.index(min(sic))]
        return sec("According to the forecast, which day will be the coldest?", d, gun + [g for g in GUNLER if g not in gun], [f"En düşük sıcaklık: {min(sic)} °C ({d})."], r, sek, ver)
    if f == 2:
        v = max(sic) - min(sic)
        return sayi_soru("What is the difference between the highest and the lowest temperature in the forecast? (°C)", v, [f"{max(sic)} − ({min(sic)}) = {v}."], r, sek, ver)
    durum = r.choice(sorted(set(dur)))
    v = dur.count(durum)
    return sayi_soru(f"How many {durum} days are there in the forecast?", v, [f"{durum}: {v} gün."], r, sek, ver)


ANKET = {"sports": ["Football", "Basketball", "Volleyball", "Tennis", "Swimming", "Cycling"], "subjects": ["Maths", "English", "History", "Science", "Art", "Music"],
         "fruits": ["Apples", "Bananas", "Oranges", "Grapes", "Cherries", "Melons"], "pets": ["Cats", "Dogs", "Birds", "Fish", "Rabbits", "Hamsters"]}


@K.aile(kod="10.5", sinif=10, unite="Reading", kazanim="Reading charts", formlar=4, sekil=(0, 1, 2, 3))
def anket(r, f):
    konu = r.choice(list(ANKET))
    et = r.sample(ANKET[konu], 4)
    deg = r.sample(range(4, 31), 4)
    sek = ("cubuk", dict(etiketler=et, degerler=deg, ylabel="number of people", deger_yaz=True, baslik=f"Survey: favourite {konu}"))
    ver = "; ".join(f"{a}: {b}" for a, b in zip(et, deg)) + "."
    if f == 0:
        d = et[deg.index(max(deg))]
        return sec(f"According to the survey, which is the most popular choice?", d, et + [x for x in ANKET[konu] if x not in et], [f"En yüksek değer: {d} ({max(deg)})."], r, sek, ver)
    if f == 1:
        d = et[deg.index(min(deg))]
        return sec(f"According to the survey, which is the least popular choice?", d, et + [x for x in ANKET[konu] if x not in et], [f"En düşük değer: {d} ({min(deg)})."], r, sek, ver)
    if f == 2:
        i, j = r.sample(range(4), 2)
        if deg[i] < deg[j]:
            i, j = j, i
        v = deg[i] - deg[j]
        return sayi_soru(f"According to the bar chart, what is the difference between the number of people who chose {et[i].lower()} and {et[j].lower()}?", v,
                         [f"{deg[i]} − {deg[j]} = {v}."], r, sek, ver)
    v = sum(deg)
    return sayi_soru("How many people took part in the survey altogether?", v, [" + ".join(map(str, deg)) + f" = {v}."], r, sek, ver)


@K.aile(kod="9.5", sinif=9, unite="Reading", kazanim="Reading notices and opening hours", formlar=3, sekil=(0, 1, 2))
def acilis(r, f):
    yer = r.choice(["City Library", "Science Museum", "Sports Centre", "Art Gallery"])
    saatler = []
    for g in GUNLER:
        if r.random() < 0.15:
            saatler.append((g, None, None))
        else:
            a = r.choice([8, 9, 10])
            k = r.choice([16, 17, 18, 19, 20])
            saatler.append((g, a, k))
    acik = [s for s in saatler if s[1]]
    kontrol(len(acik) >= 5 and len({s[2] for s in acik}) >= 3)
    sek = ("tablo", dict(basliklar=["Day", "Opening hours"], satirlar=[[g, f"{a:02d}:00 – {k:02d}:00" if a else "Closed"] for g, a, k in saatler], baslik=yer))
    ver = "; ".join(f"{g}: {f'{a}–{k}' if a else 'closed'}" for g, a, k in saatler) + "."
    if f == 0:
        enk = min(s[2] for s in acik)
        kontrol(sum(1 for s in acik if s[2] == enk) == 1)
        d = next(s[0] for s in acik if s[2] == enk)
        return sec(f"On which day does the {yer} close earliest?", d, [s[0] for s in saatler], [f"En erken kapanış {enk:02d}:00 ({d})."], r, sek, ver)
    if f == 1:
        g, a, k = r.choice(acik)
        return sayi_soru(f"How many hours is the {yer} open on {g}?", k - a, [f"{k:02d}:00 − {a:02d}:00 = {k - a} saat."], r, sek, ver, birim=" hours")
    g, a, k = r.choice(saatler)
    saat = r.choice([9, 11, 15, 17, 19])
    acikmi = bool(a) and a <= saat < k
    d = "Yes, it is open." if acikmi else "No, it is closed."
    return sec(f"Is the {yer} open on {g} at {saat:02d}:00?", d, ["Yes, it is open.", "No, it is closed.", "It opens only in the evening.", "It is open all day and night.",
                                                                 "It is closed every day."], [f"{g}: {f'{a:02d}:00–{k:02d}:00' if a else 'kapalı'}."], r, sek, ver)


DERS = ["Maths", "English", "Science", "History", "Art", "PE", "Music", "Geography"]


@K.aile(kod="9.2", sinif=9, unite="Reading", kazanim="Reading a school timetable", formlar=2, sekil=(0, 1))
def ders_programi(r, f):
    gun = GUNLER[:5]
    tablo = [[r.choice(DERS) for _ in range(4)] for _ in gun]
    sek = ("tablo", dict(basliklar=["Day", "1st", "2nd", "3rd", "4th"], satirlar=[[g] + t for g, t in zip(gun, tablo)], baslik="Class 9-B timetable"))
    ver = "; ".join(f"{g}: {', '.join(t)}" for g, t in zip(gun, tablo)) + "."
    if f == 0:
        i, j = r.randrange(5), r.randrange(4)
        d = tablo[i][j]
        sira = ["first", "second", "third", "fourth"][j]
        return sec(f"Look at the timetable. Which lesson do the students have on {gun[i]} in the {sira} period?", d, DERS, [f"{gun[i]}, {j + 1}. ders: {d}."], r, sek, ver)
    ders = r.choice(sorted({x for t in tablo for x in t}))
    v = sum(t.count(ders) for t in tablo)
    return sayi_soru(f"How many {ders} lessons do the students have in a week?", v, [f"{ders}: {v} ders."], r, sek, ver)


@K.aile(kod="10.1", sinif=10, unite="Reading", kazanim="Reading an event poster", formlar=3, sekil=(0, 1, 2))
def afis(r, f):
    olay = r.choice(["Summer Music Festival", "Charity Football Match", "Science Fair", "Book Swap Day", "Photography Exhibition", "Food Festival"])
    yer = r.choice(["Central Park", "the Town Hall", "Riverside Stadium", "Greenwood School", "the City Museum"])
    gun = r.randint(1, 28)
    ay = r.choice(["March", "April", "May", "June", "September", "October"])
    bas = r.choice([10, 11, 14, 15, 18, 19])
    bit = bas + r.randint(2, 5)
    bilet = r.choice(["Free entry", "£5 for adults, children free", "8 dollars per person", "€3 for students"])
    sek = ("tablo", dict(basliklar=["", olay], satirlar=[["Date", f"{gun} {ay}"], ["Time", f"{bas:02d}:00 – {bit:02d}:00"], ["Place", yer], ["Tickets", bilet]]))
    ver = f"{olay}: {gun} {ay}, {bas:02d}:00–{bit:02d}:00, {yer}, {bilet}."
    if f == 0:
        yerler = ["Central Park", "the Town Hall", "Riverside Stadium", "Greenwood School", "the City Museum", "the Library"]
        return sec(f"Read the poster. Where will the {olay} take place?", yer, yerler, [f"Place: {yer}."], r, sek, ver)
    if f == 1:
        return sayi_soru(f"Read the poster. How long does the {olay} last? (in hours)", bit - bas, [f"{bit:02d}:00 − {bas:02d}:00 = {bit - bas} saat."], r, sek, ver, birim=" hours")
    d = f"{gun} {ay}"
    yan = [f"{(gun % 28) + 1} {ay}", f"{gun} {r.choice([a for a in ['March', 'April', 'May', 'June', 'September', 'October'] if a != ay])}", f"{max(1, gun - 1)} {ay}",
           f"{gun + 2 if gun < 27 else gun - 3} {ay}", f"{bas} {ay}"]
    return sec(f"Read the poster. When is the {olay}?", d, yan, [f"Date: {d}."], r, sek, ver)


TARIF = [("flour", "g", 200), ("sugar", "g", 100), ("milk", "ml", 300), ("eggs", "", 2), ("butter", "g", 50)]


@K.aile(kod="9.4", sinif=9, unite="Reading", kazanim="Reading a recipe", formlar=2, sekil=(0, 1))
def tarif(r, f):
    kisi = r.choice([2, 4])
    hedef = r.choice([x for x in (2, 4, 6, 8) if x != kisi])
    oran = [(a, b, c * r.choice([1, 2]) * kisi // 2) for a, b, c in TARIF]
    sek = ("tablo", dict(basliklar=["Ingredient", f"Amount (for {kisi} people)"], satirlar=[[a.capitalize(), f"{c} {b}".strip()] for a, b, c in oran], baslik="Pancakes"))
    ver = "; ".join(f"{a}: {c} {b}".strip() for a, b, c in oran) + "."
    a, b, c = r.choice(oran)
    v = c * hedef // kisi
    kontrol(c * hedef % kisi == 0)
    if f == 0:
        return sayi_soru(f"The recipe is for {kisi} people. How {'much' if b else 'many'} {a} do you need for {hedef} people?{' (' + b + ')' if b else ''}", v,
                         [f"{c} × {hedef} ÷ {kisi} = {v}."], r, sek, ver, adim=max(1, c // 4), birim=f" {b}" if b else "")
    d = a.capitalize()
    en = max(oran, key=lambda x: x[2] if x[1] == "g" else -1)
    kontrol(sum(1 for x in oran if x[1] == "g" and x[2] == en[2]) == 1)
    return sec("Which ingredient do you need the most of (in grams)?", en[0].capitalize(), [x[0].capitalize() for x in oran] + ["Salt"], [f"Gram cinsinden en fazla: {en[0]} ({en[2]} g)."], r, sek, ver)
