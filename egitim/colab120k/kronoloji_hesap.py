"""Tarih dersleri için hesaplanmış kronoloji bilgileri: doğrulanmış tarihli olay listelerinden (colab100k/sablonlar/ink2.py, cag2.py)
iki olay arasındaki süre (yıl, ay, gün) ve olayın haftanın hangi gününe denk geldiği koddan hesaplanır."""
import datetime as dt

AY = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"]
GUN = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"]


def tarih(t):
    return f"{t[2]} {AY[t[1] - 1]} {t[0]}"


def _ekle(t, ay):
    import calendar
    y = t[0] + (t[1] - 1 + ay) // 12
    m = (t[1] - 1 + ay) % 12 + 1
    return dt.date(y, m, min(t[2], calendar.monthrange(y, m)[1]))


def fark(a, b):
    """a ≤ b; (yıl, ay, gün) — ay eklemede gün, ayın son gününe kırpılır."""
    ay = (b[0] - a[0]) * 12 + (b[1] - a[1])
    if _ekle(a, ay) > dt.date(*b):
        ay -= 1
    gun = (dt.date(*b) - _ekle(a, ay)).days
    return ay // 12, ay % 12, gun


def sure_metni(y, m, d):
    p = [f"{y} yıl" if y else "", f"{m} ay" if m else "", f"{d} gün" if d else ""]
    return " ".join(x for x in p if x) or "aynı gün"


def bilgiler(olaylar, kod, kota, r):
    ol = sorted(olaylar, key=lambda x: x[1])
    out = []
    for ad, t in ol:
        out.append(dict(kod=kod, anahtar=f"gün {ad}", soru=f"{ad} ({tarih(t)}) haftanın hangi gününe denk gelir?",
                        bilgi=f"{ad} ({tarih(t)}) {GUN[dt.date(*t).weekday()]} gününe denk gelir.",
                        aciklama="Takvim hesabıyla bulunmuştur."))
    ciftler = [(i, j) for i in range(len(ol)) for j in range(i + 1, len(ol))]
    r.shuffle(ciftler)
    for i, j in ciftler:
        if len(out) >= kota:
            break
        (a, ta), (b, tb) = ol[i], ol[j]
        s = sure_metni(*fark(ta, tb))
        gun = (dt.date(*tb) - dt.date(*ta)).days
        out.append(dict(kod=kod, anahtar=f"süre {a} {b}", soru=f"{a} ile {b} arasında ne kadar süre vardır?",
                        bilgi=f"{a} ({tarih(ta)}) ile {b} ({tarih(tb)}) arasında {s} ({gun} gün) vardır; {a} daha önce gerçekleşmiştir.",
                        aciklama="Süre, iki tarih arasındaki takvim farkıdır."))
    return out[:kota]
