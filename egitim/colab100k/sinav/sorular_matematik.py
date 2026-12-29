"""Kapalı sınav — Matematik (20 soru: 14 metin, 6 görsel).

Sorular veri setindeki şablonlardan bağımsız olarak elle yazılmıştır; doğru cevaplar `kontrol` ile hesaplanır.
Bu dosyadaki sorular ve benzerleri eğitim verisine alınmaz (uret.py benzerlik taraması yapar).
"""
from fractions import Fraction as F
import math

DERS = "matematik"


def _turev(x):
    return 3 * x * x - 6 * x


SORULAR = [
    dict(soru="$\\frac{4^{5} \\cdot 8^{2}}{16^{3}}$ işleminin sonucu kaçtır?",
         secenekler=["$4$", "$8$", "$16$", "$32$", "$64$"], dogru="C",
         kontrol=lambda: F(4 ** 5 * 8 ** 2, 16 ** 3) == 16),
    dict(soru="$\\sqrt{12} \\cdot \\sqrt{3} + \\frac{\\sqrt{48}}{\\sqrt{3}}$ işleminin sonucu kaçtır?",
         secenekler=["$8$", "$9$", "$12$", "$10$", "$14$"], dogru="D",
         kontrol=lambda: abs(math.sqrt(12) * math.sqrt(3) + math.sqrt(48) / math.sqrt(3) - 10) < 1e-9),
    dict(soru="Bir mağaza bir ürünün fiyatına önce %25 zam yapıyor, daha sonra yeni fiyat üzerinden %20 indirim uyguluyor. Ürünün son fiyatı 360 TL olduğuna göre zamdan önceki fiyatı kaç TL'dir?",
         secenekler=["300 TL", "360 TL", "320 TL", "400 TL", "450 TL"], dogru="B",
         kontrol=lambda: F(360) * F(125, 100) * F(80, 100) == 360),
    dict(soru="Bir babanın yaşı, iki çocuğunun yaşları toplamının 3 katıdır. 6 yıl sonra babanın yaşı, çocuklarının o zamanki yaşları toplamının 2 katı olacaktır. Babanın bugünkü yaşı kaçtır?",
         secenekler=["54", "45", "48", "51", "57"], dogru="A",
         kontrol=lambda: 3 * 18 + 6 == 2 * (18 + 12) and 3 * 18 == 54),
    dict(soru="Aralarında 420 km bulunan iki kentten iki otomobil aynı anda birbirlerine doğru yola çıkıyor. Otomobillerin saatteki hızları 80 km ve 60 km'dir. Karşılaştıkları anda hızlı olan otomobil kaç km yol almıştır?",
         secenekler=["180", "210", "260", "300", "240"], dogru="E",
         kontrol=lambda: 80 * F(420, 140) == 240),
    dict(soru="$|x + 1| + |x - 3| = 6$ eşitliğini sağlayan $x$ değerlerinin toplamı kaçtır?",
         secenekler=["$0$", "$1$", "$2$", "$3$", "$4$"], dogru="C",
         kontrol=lambda: sum(x for x in range(-20, 20) if abs(x + 1) + abs(x - 3) == 6) == 2),
    dict(soru="$f(x) = 3x - 2$ ve $g(x) = x^{2} + 1$ fonksiyonları veriliyor. Buna göre $(g \\circ f)(2)$ değeri kaçtır?",
         secenekler=["$13$", "$15$", "$17$", "$19$", "$25$"], dogru="C",
         kontrol=lambda: (3 * 2 - 2) ** 2 + 1 == 17),
    dict(soru="$x^{2} - 6x + k = 0$ denkleminin kökleri $x_1$ ve $x_2$'dir. $x_1 = 2x_2$ olduğuna göre $k$ kaçtır?",
         secenekler=["$6$", "$9$", "$10$", "$8$", "$12$"], dogru="D",
         kontrol=lambda: 4 + 2 == 6 and 4 * 2 == 8),
    dict(soru="$\\log_{2}(x - 1) + \\log_{2}(x + 1) = 3$ denklemini sağlayan $x$ değeri kaçtır?",
         secenekler=["$3$", "$2$", "$4$", "$5$", "$9$"], dogru="A",
         kontrol=lambda: math.isclose(math.log2(2) + math.log2(4), 3)),
    dict(soru="Bir aritmetik dizide $a_3 = 11$ ve $a_7 = 27$ olduğuna göre $a_{10}$ kaçtır?",
         secenekler=["$35$", "$37$", "$41$", "$43$", "$39$"], dogru="E",
         kontrol=lambda: (lambda d: 11 + 7 * d)(F(27 - 11, 4)) == 39),
    dict(soru="$f(x) = x^{3} - 3x^{2} + 2$ fonksiyonu için $f'(3)$ değeri kaçtır?",
         secenekler=["$6$", "$9$", "$12$", "$15$", "$18$"], dogru="B",
         kontrol=lambda: _turev(3) == 9),
    dict(soru="Türevi $2x + 1$ olan bir $f$ fonksiyonu için $f(1) = 4$ veriliyor. Buna göre $f(3)$ değeri kaçtır?",
         secenekler=["$10$", "$12$", "$14$", "$16$", "$18$"], dogru="C",
         kontrol=lambda: 4 + ((3 ** 2 + 3) - (1 + 1)) == 14),
    dict(soru="\"KALEM\" kelimesinin harflerinin yerleri değiştirilerek yazılabilecek 5 harfli kelimelerden kaç tanesi K harfiyle başlar?",
         secenekler=["$12$", "$60$", "$96$", "$24$", "$120$"], dogru="D",
         kontrol=lambda: math.factorial(4) == 24),
    dict(soru="Hilesiz iki zar birlikte atılıyor. Zarların üst yüzlerindeki sayıların toplamının 9'dan büyük olma olasılığı kaçtır?",
         secenekler=["$\\frac{1}{6}$", "$\\frac{1}{9}$", "$\\frac{5}{36}$", "$\\frac{7}{36}$", "$\\frac{1}{4}$"], dogru="A",
         kontrol=lambda: F(sum(1 for a in range(1, 7) for b in range(1, 7) if a + b > 9), 36) == F(1, 6)),
    # --- görselli ---
    dict(soru="Grafiği şekilde verilen parabolün tepe noktasının ordinatı kaçtır? (Parabol, işaretlenen noktalardan geçmektedir.)",
         secenekler=["$-5$", "$-3$", "$-4$", "$-2$", "$-1$"], dogru="C",
         sekil=("fonksiyon", dict(egriler=["x**2-2*x-3"], xlim=(-3, 5), ylim=(-5, 6), noktalar=[(-1, 0, "-1"), (3, 0, "3"), (0, -3, "-3")],
                                   xtik=list(range(-3, 6)), ytik=list(range(-5, 7)))),
         kontrol=lambda: 1 - 2 - 3 == -4),
    dict(soru="Şekildeki $ABC$ üçgeninde $m(\\hat{A}) = 2x + 10°$, $m(\\hat{B}) = 3x - 5°$ ve $C$ köşesindeki dış açının ölçüsü $120°$'dir. Buna göre $x$ kaçtır?",
         secenekler=["$21$", "$22$", "$25$", "$27$", "$23$"], dogru="E",
         sekil=("cokgen", dict(koseler=[(0, 0), (6.0, 0), (2.6, 3.8)], kose_etiket=[(0, "A"), (1, "B"), (2, "C")],
                               aci_etiket=[(0, "2x+10°"), (1, "3x−5°")], ekstra_cizgi=[((2.6, 3.8), (3.6, 5.26), "-", None)], nokta=[(3.0, 4.6, "120°")])),
         kontrol=lambda: (2 * 23 + 10) + (3 * 23 - 5) == 120),
    dict(soru="Şekildeki çemberde $[AB]$ çaptır. $C$ noktası çember üzerindedir, $|AC| = 6$ cm ve $|BC| = 8$ cm olduğuna göre çemberin yarıçapı kaç cm'dir?",
         secenekler=["$5$", "$4$", "$6$", "$7$", "$10$"], dogru="A",
         sekil=("cember", dict(noktalar=[("A", 180), ("B", 0), ("C", 106.26)], kirisler=[("A", "B"), ("A", "C"), ("C", "B")])),
         kontrol=lambda: math.hypot(6, 8) / 2 == 5),
    dict(soru="Şekilde analitik düzlemde $A(1, 2)$ ve $B(5, 5)$ noktaları verilmiştir. $AB$ doğrusunun $y$ eksenini kestiği noktanın ordinatı kaçtır?",
         secenekler=["$1$", "$\\frac{5}{4}$", "$\\frac{3}{2}$", "$\\frac{7}{4}$", "$2$"], dogru="B",
         sekil=("fonksiyon", dict(egriler=[([1, 5], [2, 5], "--")], xlim=(-1, 7), ylim=(-1, 7), noktalar=[(1, 2, "A(1, 2)"), (5, 5, "B(5, 5)")],
                                   xtik=list(range(-1, 8)), ytik=list(range(-1, 8)))),
         kontrol=lambda: 2 - F(3, 4) * 1 == F(5, 4)),
    dict(soru="Çubuk grafikte beş öğrencinin bir sınavdan aldığı puanlar verilmiştir. Puanı, beş öğrencinin puan ortalamasından yüksek olan kaç öğrenci vardır?",
         secenekler=["$1$", "$3$", "$2$", "$4$", "$5$"], dogru="C",
         sekil=("cubuk", dict(etiketler=["Ece", "Can", "Nil", "Efe", "Ada"], degerler=[60, 90, 75, 95, 80], ylabel="puan", yadim=10)),
         kontrol=lambda: sum(1 for p in [60, 90, 75, 95, 80] if p > sum([60, 90, 75, 95, 80]) / 5) == 2),
    dict(soru="Şekilde $d_1 \\parallel d_2$'dir. Kırık çizginin $d_1$ ile yaptığı açı $35°$, $d_2$ ile yaptığı açı $50°$ olduğuna göre $x$ kaç derecedir?",
         secenekler=["$75$", "$80$", "$90$", "$85$", "$95$"], dogru="D",
         sekil=("serbest", dict(ogeler=[("cizgi", (0.5, 5), (9, 5), "-"), ("cizgi", (0.5, 1), (9, 1), "-"), ("cizgi", (2, 5), (6, 3), "-"), ("cizgi", (6, 3), (2, 1), "-"),
                                        ("metin", 9.4, 5, "d₁"), ("metin", 9.4, 1, "d₂"), ("metin", 3.1, 4.55, "35°"), ("metin", 3.1, 1.45, "50°"), ("metin", 5.4, 3.0, "x", 14)],
                                xlim=(0, 10), ylim=(0, 6))),
         kontrol=lambda: 35 + 50 == 85),
]
