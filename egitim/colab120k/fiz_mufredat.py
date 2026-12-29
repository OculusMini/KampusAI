"""Fizik — Maarif uyumlu müfredat haritası (6 ünite · 21 öğrenme çıktısı), aile eşlemesi ve el ile yazılmış kanonik bilgiler.

Ünite adları Türkiye Yüzyılı Maarif Modeli fizik temalarına dayanır (veri/uzman/maarif/maarif_temalar.json:
9: Fizik Bilimi ve Kariyer Keşfi, Kuvvet ve Hareket, Akışkanlar, Enerji · 10: Kuvvet ve Hareket, Enerji, Elektrik, Dalgalar ·
11: Kuvvet ve Hareket, Elektrik ve Manyetizma, Optik · 12: Kuvvet ve Hareket, Enerji, Dalgalar, Madde ve Doğası).
Öğrenme çıktısı kodları (FIZ-Fxx) bu veri setinin iç kodlarıdır. program: "maarif" = Maarif teması kapsamında;
"maarif_gecis" = 12. sınıf ve 2027 YKS (eski program) kapsamında kalan konu. g = 10 m/s² alınır.
"""

UNITELER = {
    1: dict(ad="1. Ünite: Fizik Bilimi ve Nicelikler", maarif_tema="Fizik Bilimi ve Kariyer Keşfi", siniflar=[9]),
    2: dict(ad="2. Ünite: Kuvvet ve Hareket", maarif_tema="Kuvvet ve Hareket", siniflar=[9, 10, 11, 12]),
    3: dict(ad="3. Ünite: Akışkanlar", maarif_tema="Akışkanlar", siniflar=[9]),
    4: dict(ad="4. Ünite: Enerji", maarif_tema="Enerji", siniflar=[9, 10, 12]),
    5: dict(ad="5. Ünite: Elektrik ve Manyetizma", maarif_tema="Elektrik; Elektrik ve Manyetizma", siniflar=[10, 11]),
    6: dict(ad="6. Ünite: Dalgalar, Optik ve Madde ve Doğası", maarif_tema="Dalgalar; Optik; Madde ve Doğası", siniflar=[10, 11, 12]),
}

# kod: (ünite, metin, sınıflar, program, adım)
KAZANIMLAR = {
    "FIZ-F01": (1, "Fiziksel nicelikleri sınıflandırır; birimleri ve büyüklükleri kullanır.", [9], "maarif", "03"),
    "FIZ-F02": (1, "Vektörleri toplar, bileşenlerine ayırır ve yorumlar.", [9], "maarif", "03"),
    "FIZ-F03": (2, "Hareketin temel kavramlarını, sabit hızlı ve bağıl hareketi açıklar.", [9, 10], "maarif", "03"),
    "FIZ-F04": (2, "Konum-zaman ve hız-zaman grafiklerini yorumlar.", [10], "maarif", "03"),
    "FIZ-F05": (2, "Bir boyutta sabit ivmeli hareketi modeller.", [10], "maarif", "03"),
    "FIZ-F06": (2, "Serbest düşme ve atış hareketlerini inceler.", [11], "maarif", "03"),
    "FIZ-F07": (2, "Newton'ın hareket yasalarını; ağırlık, yay ve sürtünme kuvvetlerini uygular.", [9, 10, 11], "maarif", "03"),
    "FIZ-F08": (2, "Düzgün çembersel hareketi ve kütle çekimini inceler.", [11, 12], "maarif_gecis", "03"),
    "FIZ-F09": (2, "Tork, denge ve basit makinelerle problem çözer.", [9, 11], "maarif", "03"),
    "FIZ-F10": (2, "İtme, çizgisel momentum ve momentumun korunumunu uygular.", [11], "maarif", "03"),
    "FIZ-F11": (3, "Kütle, hacim ve özkütle ilişkisini kullanır.", [9], "maarif", "03"),
    "FIZ-F12": (3, "Katı, sıvı ve gaz basıncını ve basıncın uygulamalarını açıklar.", [9], "maarif", "03"),
    "FIZ-F13": (3, "Kaldırma kuvvetini ve akışkanların akışını inceler.", [9], "maarif", "03"),
    "FIZ-F14": (4, "İş, enerji, güç ve verim ilişkilerini ve enerjinin korunumunu uygular.", [9, 10], "maarif", "03"),
    "FIZ-F15": (4, "Isı, sıcaklık, hâl değişimi, ısıl denge ve genleşmeyi modeller.", [9], "maarif", "03"),
    "FIZ-F16": (4, "Basit harmonik hareketi ve yay sisteminde enerjiyi inceler.", [12], "maarif_gecis", "03"),
    "FIZ-F17": (5, "Elektrik yükü, elektrik alan ve sığa kavramlarını kullanır.", [10, 11], "maarif", "03"),
    "FIZ-F18": (5, "Elektrik akımı, Ohm yasası ve direnç bağlamalarıyla devreleri çözümler.", [10], "maarif", "03"),
    "FIZ-F19": (5, "Elektrik enerjisi ve gücünü, manyetik kuvveti ve transformatörleri inceler.", [10, 11], "maarif", "03"),
    "FIZ-F20": (6, "Periyodik hareketi, dalgaların ve sesin temel özelliklerini açıklar.", [10], "maarif", "03"),
    "FIZ-F21": (6, "Işığın yansıma ve kırılmasını, mercekleri ve modern fiziğe giriş konularını inceler.", [10, 11, 12], "maarif", "03"),
}

RESMI_KOD = {}

AILE_KAZANIM = {
    "nicelikler": "FIZ-F01", "birim_hiz": "FIZ-F01", "vektor": "FIZ-F02", "vektor_dik": "FIZ-F02", "vektor_bilesen": "FIZ-F02",
    "ortalama_hiz": "FIZ-F03", "sabit_hiz": "FIZ-F03", "bagil_hiz": "FIZ-F03", "akinti": "FIZ-F03",
    "hareket_grafik": "FIZ-F04", "ivmeli_hiz": "FIZ-F05", "ivmeli_yol": "FIZ-F05",
    "serbest_dusme": "FIZ-F06", "serbest_hiz": "FIZ-F06", "yatay_atis": "FIZ-F06",
    "newton2": "FIZ-F07", "agirlik": "FIZ-F07", "surtunme": "FIZ-F07", "surtunmeli_ivme": "FIZ-F07", "hooke": "FIZ-F07",
    "merkezcil": "FIZ-F08", "acisal": "FIZ-F08", "merkezcil_kuvvet": "FIZ-F08", "oran_kuvvet": "FIZ-F08",
    "tork": "FIZ-F09", "kaldirac": "FIZ-F09", "egik_duzlem": "FIZ-F09",
    "momentum": "FIZ-F10", "itme": "FIZ-F10", "yapisik_carpisma": "FIZ-F10",
    "ozkutle": "FIZ-F11",
    "kati_basinc": "FIZ-F12", "sivi_basinc": "FIZ-F12", "hidrolik": "FIZ-F12", "gaz_basinc": "FIZ-F12",
    "kaldirma": "FIZ-F13", "akis_hizi": "FIZ-F13",
    "is_": "FIZ-F14", "kinetik": "FIZ-F14", "potansiyel": "FIZ-F14", "guc": "FIZ-F14", "verim": "FIZ-F14", "enerji_korunum": "FIZ-F14", "fren_mesafesi": "FIZ-F14",
    "isi": "FIZ-F15", "isi_sigasi": "FIZ-F15", "hal_degisimi": "FIZ-F15", "isil_denge": "FIZ-F15", "genlesme": "FIZ-F15", "sicaklik_k": "FIZ-F15", "sicaklik_f": "FIZ-F15",
    "yay": "FIZ-F16", "yay_enerji": "FIZ-F16",
    "yuk_paylasimi": "FIZ-F17", "elektrik_alan": "FIZ-F17", "kondansator": "FIZ-F17",
    "yuk_akim": "FIZ-F18", "ohm": "FIZ-F18", "seri_devre": "FIZ-F18", "paralel_devre": "FIZ-F18",
    "elektrik_guc": "FIZ-F19", "elektrik_enerji": "FIZ-F19", "transformator": "FIZ-F19", "manyetik_kuvvet": "FIZ-F19", "enerji_tuketimi": "FIZ-F19",
    "dalga": "FIZ-F20", "periyot": "FIZ-F20", "frekans_tur": "FIZ-F20", "yanki": "FIZ-F20",
    "kirilma_indisi": "FIZ-F21", "mercek": "FIZ-F21", "duz_ayna": "FIZ-F21", "fotoelektrik": "FIZ-F21", "yari_omur": "FIZ-F21",
    "aydinlanma": "FIZ-F21", "mercek_gucu": "FIZ-F21",
}

# gerçek yaşam bağlamında model kurma, grafik/veri yorumu ya da deney tasarımı isteyen aileler
BECERI_AILELER = {"hareket_grafik", "vektor", "bagil_hiz", "akinti", "ortalama_hiz", "verim", "hidrolik", "kaldirma", "akis_hizi",
                  "gaz_basinc", "isil_denge", "enerji_tuketimi", "elektrik_enerji", "transformator", "yanki", "yari_omur", "duz_ayna",
                  "fren_mesafesi", "enerji_korunum", "nicelikler", "yapisik_carpisma", "sicaklik_f", "isi_sigasi", "egik_duzlem"}

BILGI_HAVUZU = {}
HATA = {}

_B = r"\cdot"
# (aile, kategori, anahtar, kanonik bilgi, açıklama, anahtar kelimeler)
BILGILER = [
    ("nicelikler", "tanım", "temel ve türetilmiş büyüklükler", "Uluslararası Birim Sistemi'nde (SI) yedi temel büyüklük vardır: uzunluk (m), kütle (kg), zaman (s), elektrik akımı (A), sıcaklık (K), madde miktarı (mol) ve ışık şiddeti (cd). Diğer büyüklükler bunlardan türetilir.", "Örneğin hız, uzunluğun zamana bölümüyle türetilen bir büyüklüktür ve birimi m/s'dir.", ["temel", "türetilmiş", "birim"]),
    ("nicelikler", "tanım", "skaler ve vektörel büyüklükler", "Yalnızca büyüklükle tanımlanan niceliklere skaler, büyüklüğün yanında yönü de olan niceliklere vektörel büyüklük denir.", "Kütle, zaman, enerji ve sıcaklık skaler; kuvvet, hız, ivme ve yer değiştirme vektörel büyüklüklerdir.", ["skaler", "vektörel", "yön"]),
    ("vektor", "kural", "aynı doğrultudaki vektörlerin toplamı", "Aynı yönlü iki vektörün bileşkesinin büyüklüğü vektörlerin büyüklükleri toplamına, zıt yönlü iki vektörünkü ise büyüklükleri farkına eşittir.", "Bileşke, büyüklüğü fazla olan vektörün yönündedir.", ["bileşke", "vektör", "zıt yönlü"]),
    ("birim_hiz", "kural", "km/h ile m/s dönüşümü", "1 km/h $= \\frac{1000 \\text{ m}}{3600 \\text{ s}} = \\frac{1}{3{,}6}$ m/s olduğundan km/h cinsinden hız 3,6'ya bölünerek m/s'ye çevrilir; m/s cinsinden hız 3,6 ile çarpılarak km/h'e çevrilir.", "Örneğin 72 km/h, 20 m/s'ye eşittir.", ["3{,}6", "km/h"]),
    ("vektor_bilesen", "kural", "bir vektörü bileşenlerine ayırma", "Yatayla $\\alpha$ açısı yapan $\\vec{F}$ vektörünün yatay bileşeni $F_x = F \\cdot \\cos \\alpha$, düşey bileşeni $F_y = F \\cdot \\sin \\alpha$ olur.", "$37^\\circ$ için $\\sin 37^\\circ = 0{,}6$ ve $\\cos 37^\\circ = 0{,}8$ alınır.", ["\\cos 37", "bileşen"]),
    ("vektor_dik", "kural", "dik iki kuvvetin bileşkesi", "Birbirine dik iki kuvvetin bileşkesinin büyüklüğü Pisagor bağıntısıyla bulunur: $R = \\sqrt{F_1^{2} + F_2^{2}}$.", "Örneğin 6 N ve 8 N büyüklüğündeki dik iki kuvvetin bileşkesi 10 N'dir.", ["\\sqrt{F_1^{2}", "bileşke"]),
    ("vektor", "kural", "dik vektörlerin bileşkesi", "Aralarındaki açı $90^\\circ$ olan $\\vec{A}$ ve $\\vec{B}$ vektörlerinin bileşkesinin büyüklüğü $R = \\sqrt{A^{2} + B^{2}}$ bağıntısıyla bulunur.", "Örneğin 3 N ve 4 N büyüklüğündeki dik iki kuvvetin bileşkesi 5 N'dir.", ["bileşke", "dik", "sqrt"]),
    ("ortalama_hiz", "tanım", "ortalama sürat", "Ortalama sürat, alınan toplam yolun toplam süreye bölümüdür: $v_{ort} = \\frac{x_{toplam}}{t_{toplam}}$.", "Ortalama sürat, hızların aritmetik ortalaması değildir; toplam yol ve toplam süre kullanılır.", ["toplam", "ortalama", "süre"]),
    ("sabit_hiz", "formül", "sabit hızlı hareket", "Sabit hızla hareket eden bir cismin aldığı yol $x = v \\cdot t$ bağıntısıyla bulunur.", "Sabit hızlı harekette konum-zaman grafiği doğrusal, hız-zaman grafiği yatay bir doğrudur.", ["v \\cdot t", "sabit hız"]),
    ("bagil_hiz", "tanım", "bağıl hız", "Bir cismin başka bir cisme göre hızına bağıl hız denir: $\\vec{v}_{AB} = \\vec{v}_A - \\vec{v}_B$.", "Aynı yönde giden iki aracın birbirine göre hızının büyüklüğü, hızlarının farkına eşittir.", ["v_{ab}", "bağıl", "göre"]),
    ("akinti", "kural", "akıntıda hareket", "Akıntı yönünde ilerleyen bir kayığın yere göre hızı, kayığın suya göre hızı ile akıntı hızının toplamına eşittir: $v = v_k + v_a$.", "Akıntıya karşı ilerleyen kayığın yere göre hızı ise $v_k - v_a$ olur.", ["v_k + v_a", "akıntı"]),
    ("hareket_grafik", "kural", "konum-zaman grafiğinin eğimi", "Konum-zaman grafiğinin eğimi hızı verir.", "Eğimi sabit olan doğrusal bir konum-zaman grafiği sabit hızlı hareketi gösterir.", ["eğim", "konum", "grafik"]),
    ("hareket_grafik", "kural", "hız-zaman grafiğinin altındaki alan", "Hız-zaman grafiği ile zaman ekseni arasında kalan alan yer değiştirmeyi, grafiğin eğimi ivmeyi verir.", "Zaman ekseninin altında kalan alan negatif yer değiştirme olarak alınır.", ["alan", "hız-zaman", "yer değiştirme"]),
    ("ivmeli_hiz", "formül", "sabit ivmeli harekette hız", "Sabit ivmeli harekette hız $v = v_0 + a t$ bağıntısıyla değişir; ivme $a = \\frac{\\Delta v}{\\Delta t}$ olur.", "İvme, birim zamandaki hız değişimidir ve birimi m/s² dir.", ["v_0 + a t", "ivme"]),
    ("ivmeli_yol", "formül", "durgun hâlden başlayan ivmeli hareket", "Durgun hâlden sabit ivmeyle harekete başlayan bir cismin $t$ sürede aldığı yol $x = \\frac{1}{2} a t^{2}$ olur.", "Yol zamanın karesiyle orantılı olduğu için süre iki katına çıkarsa yol dört katına çıkar.", ["\\frac{1}{2} a t^{2}", "durgun"]),
    ("serbest_dusme", "formül", "serbest düşme", "Serbest bırakılan bir cismin $t$ sürede düştüğü yükseklik $h = \\frac{1}{2} g t^{2}$, hızı $v = g t$ olur.", "Hava direnci önemsenmezse serbest düşme hareketi kütleden bağımsızdır.", ["g t^{2}", "serbest"]),
    ("serbest_hiz", "formül", "serbest düşmede hız", "Serbest düşen bir cismin $t$ saniye sonraki hızı $v = g \\cdot t$ bağıntısıyla bulunur.", "$g = 10$ m/s² alındığında cismin hızı her saniye 10 m/s artar.", ["g \\cdot t", "serbest"]),
    ("yatay_atis", "kural", "yatay atış", "Yatay atılan bir cisim yatayda sabit hızlı, düşeyde serbest düşme hareketi yapar; uçuş süresi yalnızca yüksekliğe bağlıdır: $h = \\frac{1}{2} g t^{2}$.", "Yatayda alınan yol $x = v_0 \\cdot t$ bağıntısıyla bulunur.", ["yatay", "v_0", "t^{2}"]),
    ("newton2", "yasa", "Newton'ın ikinci yasası", "Bir cisme etki eden net kuvvet, cismin kütlesi ile ivmesinin çarpımına eşittir: $F_{net} = m \\cdot a$.", "İvme net kuvvetle aynı yöndedir; net kuvvet sıfırsa cisim duruyor ya da sabit hızla hareket ediyordur.", ["m \\cdot a", "net kuvvet"]),
    ("newton2", "yasa", "Newton'ın birinci ve üçüncü yasası", "Net kuvvet sıfır ise cisim hareket durumunu korur (eylemsizlik). Bir cisim diğerine kuvvet uygularsa ikinci cisim de birinciye eşit büyüklükte ve zıt yönde kuvvet uygular (etki-tepki).", "Etki ve tepki kuvvetleri farklı cisimlere etki ettiği için birbirini dengelemez.", ["eylemsizlik", "etki", "tepki"]),
    ("agirlik", "formül", "ağırlık", "Ağırlık, kütleye etki eden yer çekimi kuvvetidir: $G = m \\cdot g$. Kütle değişmez, ağırlık ise bulunulan yerin çekim ivmesine göre değişir.", "Yeryüzünde $g = 10$ m/s² alınırsa 5 kg kütleli bir cismin ağırlığı 50 N olur.", ["m \\cdot g", "ağırlık"]),
    ("surtunme", "formül", "kinetik sürtünme kuvveti", "Yatay düzlemde kayan bir cisme etki eden sürtünme kuvveti $f_s = k \\cdot N = k \\cdot m \\cdot g$ bağıntısıyla bulunur; $k$ sürtünme katsayısıdır.", "Sürtünme kuvveti her zaman harekete ya da hareket eğilimine zıt yöndedir.", ["k \\cdot m \\cdot g", "sürtünme"]),
    ("surtunmeli_ivme", "kural", "sürtünmeli düzlemde ivme", "Sürtünmeli yatay düzlemde çekilen cismin ivmesi, uygulanan kuvvet ile sürtünme kuvvetinin farkının kütleye bölümüdür: $a = \\frac{F - f_s}{m}$.", "Uygulanan kuvvet sürtünme kuvvetinden küçükse durgun cisim harekete geçmez.", ["f_s", "sürtünme", "ivme"]),
    ("hooke", "yasa", "Hooke yasası", "Esneklik sınırı içinde bir yayın uzama miktarı uygulanan kuvvetle doğru orantılıdır: $F = k \\cdot x$; $k$ yay sabitidir (N/m).", "Yay sabiti büyük olan yay aynı kuvvetle daha az uzar.", ["k \\cdot x", "yay sabiti"]),
    ("merkezcil", "formül", "merkezcil ivme", "Düzgün çembersel harekette merkezcil ivme $a_m = \\frac{v^{2}}{r} = \\omega^{2} r$ bağıntısıyla bulunur ve her an çemberin merkezine yöneliktir.", "Hızın büyüklüğü sabit kalsa da yönü sürekli değiştiği için cisim ivmelidir.", ["v^{2}", "merkezcil"]),
    ("acisal", "formül", "açısal hız ve çizgisel hız", "Düzgün çembersel harekette çizgisel hız ile açısal hız arasında $v = \\omega \\cdot r$ ilişkisi vardır; $\\omega = \\frac{2\\pi}{T}$ olur.", "Açısal hızın birimi rad/s'dir.", ["\\omega", "açısal"]),
    ("merkezcil_kuvvet", "formül", "merkezcil kuvvet", "Düzgün çembersel hareket yapan cisme etki eden merkezcil kuvvet $F_m = \\frac{m v^{2}}{r}$ bağıntısıyla bulunur.", "Virajda aracı yörüngede tutan merkezcil kuvveti yol ile tekerlek arasındaki sürtünme sağlar.", ["m v^{2}", "merkezcil"]),
    ("oran_kuvvet", "yasa", "Newton'ın kütle çekim yasası", "İki cisim arasındaki kütle çekim kuvveti kütlelerin çarpımıyla doğru, aralarındaki uzaklığın karesiyle ters orantılıdır: $F = G \\frac{m_1 m_2}{d^{2}}$.", "Uzaklık iki katına çıkarılırsa çekim kuvveti dörtte birine iner.", ["d^{2}", "çekim", "ters orantılı"]),
    ("oran_kuvvet", "yasa", "Coulomb yasası", "İki noktasal yük arasındaki elektriksel kuvvet yüklerin çarpımıyla doğru, aralarındaki uzaklığın karesiyle ters orantılıdır: $F = k \\frac{q_1 q_2}{d^{2}}$.", "Aynı işaretli yükler birbirini iter, zıt işaretli yükler çeker.", ["q_1", "coulomb", "d^{2}"]),
    ("tork", "formül", "tork", "Bir kuvvetin bir noktaya göre torku, kuvvetin büyüklüğü ile kuvvetin doğrultusunun o noktaya dik uzaklığının çarpımıdır: $\\tau = F \\cdot d$.", "Bir cismin dönme dengesinde olması için noktaya göre toplam torkun sıfır olması gerekir.", ["F \\cdot d", "tork"]),
    ("kaldirac", "kural", "kaldıraçta denge", "Dengedeki bir kaldıraçta kuvvet ile kuvvet kolunun çarpımı, yük ile yük kolunun çarpımına eşittir: $F \\cdot x_F = G \\cdot x_G$.", "Kuvvet kolu yük kolundan uzunsa kaldıraç kuvvetten kazanç sağlar.", ["kaldıraç", "kol"]),
    ("egik_duzlem", "kural", "sürtünmesiz eğik düzlem", "Sürtünmesiz eğik düzlemde bir yükü sabit hızla çıkarmak için gereken kuvvet $F = G \\cdot \\frac{h}{L}$ bağıntısıyla bulunur.", "Eğik düzlem kuvvetten kazanç sağlar, yoldan kaybettirir; işten kazanç sağlamaz.", ["eğik düzlem", "\\frac{h}{L}"]),
    ("momentum", "formül", "çizgisel momentum", "Bir cismin çizgisel momentumu kütlesi ile hızının çarpımıdır: $p = m \\cdot v$. Momentum vektörel bir büyüklüktür ve birimi kg·m/s'dir.", "Hız yön değiştirirse momentum da yön değiştirir.", ["m \\cdot v", "momentum"]),
    ("itme", "formül", "itme ve momentum değişimi", "Bir cisme uygulanan itme, kuvvet ile etki süresinin çarpımıdır ve cismin momentumundaki değişime eşittir: $F \\cdot \\Delta t = \\Delta p$.", "Hava yastığı, çarpışma süresini uzatarak cisme etki eden ortalama kuvveti azaltır.", ["\\Delta t", "itme"]),
    ("yapisik_carpisma", "yasa", "momentumun korunumu", "Dış kuvvetlerin etki etmediği bir sistemde toplam momentum korunur. Çarpışıp yapışan iki cisim için $m_1 v_1 + m_2 v_2 = (m_1 + m_2) v$ olur.", "Yapışarak gerçekleşen çarpışmalarda momentum korunur ancak kinetik enerjinin bir kısmı başka enerji türlerine dönüşür.", ["(m_1 + m_2) v", "korunum"]),
    ("ozkutle", "formül", "özkütle", "Özkütle, bir maddenin birim hacminin kütlesidir: $d = \\frac{m}{V}$. Belirli sıcaklık ve basınçta saf maddeler için ayırt edici bir özelliktir.", "Suyun özkütlesi yaklaşık 1 g/cm³ yani 1000 kg/m³ tür.", ["\\frac{m}{v}", "özkütle"]),
    ("ozkutle", "kural", "karışımın özkütlesi", "Birbiri içinde çözünen maddelerin oluşturduğu karışımın özkütlesi toplam kütlenin toplam hacme bölümüdür: $d_{karışım} = \\frac{m_1 + m_2}{V_1 + V_2}$.", "Karışımın özkütlesi, karışan maddelerin özkütleleri arasında bir değer alır.", ["karışım", "toplam"]),
    ("kati_basinc", "formül", "katı basıncı", "Katıların bulundukları yüzeye uyguladığı basınç, dik kuvvetin yüzey alanına bölümüdür: $P = \\frac{F}{A}$. Basıncın birimi pascal'dır (1 Pa = 1 N/m²).", "Aynı kuvvet daha küçük bir yüzeye uygulanırsa basınç artar; bu yüzden bıçağın keskin tarafı kolay keser.", ["\\frac{F}{A}", "basınç"]),
    ("sivi_basinc", "formül", "sıvı basıncı", "Durgun bir sıvının $h$ derinliğinde oluşturduğu basınç $P = h \\cdot d \\cdot g$ bağıntısıyla bulunur.", "Sıvı basıncı kabın şekline değil, yalnızca derinliğe, sıvının özkütlesine ve çekim ivmesine bağlıdır.", ["h \\cdot d \\cdot g", "derinlik"]),
    ("hidrolik", "yasa", "Pascal ilkesi", "Kapalı bir kaptaki sıvıya uygulanan basınç sıvının her noktasına aynen iletilir. Hidrolik sistemde $\\frac{F_1}{A_1} = \\frac{F_2}{A_2}$ olur.", "Hidrolik fren ve kriko gibi araçlar küçük kuvvetle büyük kuvvet elde etmeyi sağlar.", ["pascal", "\\frac{F_1}{A_1}", "piston"]),
    ("gaz_basinc", "yasa", "Boyle yasası", "Sabit sıcaklıkta belirli miktardaki bir gazın basıncı ile hacminin çarpımı sabittir: $P_1 V_1 = P_2 V_2$.", "Sabit sıcaklıkta gazın hacmi yarıya inerse basıncı iki katına çıkar.", ["P_1 V_1", "boyle", "basınç"]),
    ("gaz_basinc", "tanım", "açık hava basıncı", "Atmosferi oluşturan havanın ağırlığından kaynaklanan basınca açık hava basıncı denir; deniz seviyesinde yaklaşık 1 atm ya da 76 cmHg'dir.", "Yükseklere çıkıldıkça hava azaldığı için açık hava basıncı düşer.", ["açık hava", "atm"]),
    ("kaldirma", "yasa", "Arşimet ilkesi", "Bir sıvıya batırılan cisme, yer değiştirdiği sıvının ağırlığına eşit büyüklükte, yukarı yönlü kaldırma kuvveti etki eder: $F_k = V_{batan} \\cdot d_{sıvı} \\cdot g$.", "Cisim yüzüyorsa kaldırma kuvveti cismin ağırlığına eşittir.", ["kaldırma", "v_{batan}", "d_{sıvı}"]),
    ("akis_hizi", "kural", "süreklilik denklemi", "Sıkıştırılamaz bir akışkanın borudaki akışında kesit alanı ile akış hızının çarpımı her yerde aynıdır: $A_1 v_1 = A_2 v_2$.", "Boru daraldıkça akışkanın hızı artar.", ["A_1 v_1", "kesit"]),
    ("is_", "formül", "iş", "Bir kuvvetin yaptığı iş, kuvvetin hareket doğrultusundaki bileşeni ile yer değiştirmenin çarpımıdır: $W = F \\cdot x$. İşin birimi joule'dür (J).", "Kuvvet hareket doğrultusuna dikse iş yapmaz.", ["F \\cdot x", "iş"]),
    ("kinetik", "formül", "kinetik enerji", "Kütlesi $m$, hızı $v$ olan bir cismin kinetik enerjisi $E_k = \\frac{1}{2} m v^{2}$ bağıntısıyla bulunur.", "Hız iki katına çıkarsa kinetik enerji dört katına çıkar.", ["\\frac{1}{2} m v^{2}", "kinetik"]),
    ("potansiyel", "formül", "çekim potansiyel enerjisi", "Yerden $h$ yüksekliğindeki $m$ kütleli bir cismin çekim potansiyel enerjisi $E_p = m \\cdot g \\cdot h$ olur.", "Potansiyel enerji, seçilen sıfır düzeyine (çoğunlukla yer) göre hesaplanır.", ["m \\cdot g \\cdot h", "potansiyel"]),
    ("guc", "formül", "güç", "Güç, birim zamanda yapılan iş ya da aktarılan enerjidir: $P = \\frac{W}{t}$. Gücün birimi watt'tır (1 W = 1 J/s).", "Aynı işi daha kısa sürede yapan makinenin gücü daha büyüktür.", ["\\frac{W}{t}", "güç"]),
    ("verim", "formül", "verim", "Bir makinenin verimi, yararlı enerjinin harcanan toplam enerjiye oranıdır: $\\eta = \\frac{E_{yararlı}}{E_{harcanan}} \\cdot 100$.", "Sürtünme ve ısı kayıpları nedeniyle hiçbir makinenin verimi %100 olamaz.", ["verim", "yararlı"]),
    ("enerji_korunum", "yasa", "mekanik enerjinin korunumu", "Sürtünmesiz ortamda bir cismin mekanik enerjisi (kinetik ve potansiyel enerjilerinin toplamı) korunur: $m g h = \\frac{1}{2} m v^{2}$.", "Serbest bırakılan cismin yere çarpma hızı $v = \\sqrt{2gh}$ olur ve kütleye bağlı değildir.", ["m g h", "korunum", "\\sqrt{2gh}"]),
    ("fren_mesafesi", "kural", "iş-enerji teoremi", "Bir cisme etki eden net kuvvetin yaptığı iş, cismin kinetik enerjisindeki değişime eşittir. Fren yaparak duran araç için $F \\cdot d = \\frac{1}{2} m v^{2}$ olur.", "Hız iki katına çıkarsa aynı fren kuvvetiyle durma mesafesi dört katına çıkar.", ["F \\cdot d", "kinetik enerji"]),
    ("isi", "formül", "ısı alışverişi", "Bir maddenin sıcaklığını $\\Delta T$ kadar değiştirmek için gereken ısı $Q = m \\cdot c \\cdot \\Delta T$ bağıntısıyla bulunur; $c$ öz ısıdır.", "Suyun öz ısısı 1 cal/g·°C dir; bu değer birçok maddeninkinden büyüktür.", ["m \\cdot c", "\\delta t", "öz ısı"]),
    ("isi_sigasi", "formül", "ısı sığası", "Bir cismin ısı sığası, sıcaklığını 1 °C değiştirmek için gereken ısıdır: $C = m \\cdot c$.", "Isı sığası kütleye bağlı olduğu için ayırt edici bir özellik değildir; öz ısı ise ayırt edicidir.", ["m \\cdot c", "ısı sığası"]),
    ("hal_degisimi", "formül", "hâl değişim ısısı", "Erime ya da kaynama sıcaklığındaki $m$ kütleli saf maddenin hâl değiştirmesi için gereken ısı $Q = m \\cdot L$ olur; $L$ erime ya da buharlaşma ısısıdır.", "Saf maddeler hâl değiştirirken sıcaklıkları sabit kalır.", ["m \\cdot l", "hâl değişimi"]),
    ("isil_denge", "kural", "ısıl denge", "Sıcaklıkları farklı maddeler temas ettirildiğinde sıcak olan ısı verir, soğuk olan ısı alır; ısı kaybı yoksa verilen ısı alınan ısıya eşittir ve maddeler ortak bir denge sıcaklığına ulaşır.", "Aynı maddeden eşit kütleler karıştırılırsa denge sıcaklığı ilk sıcaklıkların ortalaması olur.", ["denge", "alınan", "verilen"]),
    ("genlesme", "formül", "boyca uzama", "Sıcaklığı $\\Delta T$ kadar artan $L_0$ boyundaki katı çubuğun uzama miktarı $\\Delta L = L_0 \\cdot \\lambda \\cdot \\Delta T$ bağıntısıyla bulunur.", "Demiryolu raylarının arasında bırakılan boşluklar genleşmeye izin vermek içindir.", ["\\lambda", "uzama"]),
    ("sicaklik_k", "formül", "Kelvin ölçeği", "Kelvin ve Celsius sıcaklıkları arasında $T = t + 273$ ilişkisi vardır. 0 K mutlak sıfırdır.", "Sıcaklık farkı iki ölçekte de aynı sayıyla ifade edilir.", ["t + 273", "kelvin"]),
    ("sicaklik_f", "formül", "Fahrenheit ölçeği", "Fahrenheit ve Celsius sıcaklıkları arasında $T_F = 1{,}8 \\cdot t + 32$ ilişkisi vardır.", "Suyun donma noktası 32 °F, deniz seviyesinde kaynama noktası 212 °F'tır.", ["1{,}8", "fahrenheit"]),
    ("yay", "formül", "yay sarkacının periyodu", "Yay sabiti $k$ olan yaya bağlı $m$ kütleli cismin basit harmonik hareketinin periyodu $T = 2\\pi \\sqrt{\\frac{m}{k}}$ olur.", "Periyot genliğe bağlı değildir.", ["2\\pi", "periyot", "\\frac{m}{k}"]),
    ("yay_enerji", "formül", "yayda depolanan enerji", "$x$ kadar uzatılan ya da sıkıştırılan yayda depolanan esneklik potansiyel enerjisi $E = \\frac{1}{2} k x^{2}$ olur.", "Basit harmonik harekette denge noktasında kinetik enerji, uç noktalarda potansiyel enerji en büyüktür.", ["\\frac{1}{2} k x^{2}", "esneklik"]),
    ("yuk_paylasimi", "kural", "özdeş kürelerde yük paylaşımı", "Özdeş iki iletken küre birbirine dokundurulursa toplam yük korunur ve aralarında eşit paylaşılır: $q = \\frac{q_1 + q_2}{2}$.", "Yük korunumu nedeniyle dokunmadan önceki ve sonraki toplam yük aynıdır.", ["q_1 + q_2", "yük"]),
    ("elektrik_alan", "formül", "düzgün elektrik alan", "Aralarında $V$ potansiyel farkı bulunan ve $d$ uzaklıktaki paralel levhalar arasında düzgün elektrik alan oluşur: $E = \\frac{V}{d}$.", "Elektrik alan pozitif levhadan negatif levhaya doğrudur ve birimi V/m ya da N/C'dir.", ["\\frac{V}{d}", "elektrik alan"]),
    ("kondansator", "formül", "sığa", "Bir kondansatörün depoladığı yük, sığası ile uçları arasındaki gerilimin çarpımıdır: $Q = C \\cdot V$. Sığanın birimi faraddır (F).", "Aynı gerilimde sığası büyük olan kondansatör daha çok yük depolar.", ["C \\cdot V", "sığa"]),
    ("yuk_akim", "formül", "elektrik akımı", "Elektrik akımı, iletkenin kesitinden birim zamanda geçen yük miktarıdır: $I = \\frac{q}{t}$. Akımın birimi amperdir (1 A = 1 C/s).", "Akımın yönü, pozitif yüklerin hareket yönü olarak kabul edilir.", ["\\frac{q}{t}", "akım"]),
    ("ohm", "yasa", "Ohm yasası", "Bir iletkenin uçları arasındaki potansiyel farkı ile iletkenden geçen akım doğru orantılıdır: $V = I \\cdot R$.", "Ampermetre devreye seri, voltmetre paralel bağlanır.", ["I \\cdot R", "ohm"]),
    ("seri_devre", "kural", "seri bağlı dirençler", "Seri bağlı dirençlerin eşdeğer direnci dirençlerin toplamıdır: $R_{eş} = R_1 + R_2 + \\dots$ Seri bağlı dirençlerin hepsinden aynı akım geçer.", "Seri devrede bir direnç koparsa devreden akım geçmez.", ["seri", "R_1 + R_2"]),
    ("paralel_devre", "kural", "paralel bağlı dirençler", "Paralel bağlı dirençlerin eşdeğer direnci $\\frac{1}{R_{eş}} = \\frac{1}{R_1} + \\frac{1}{R_2} + \\dots$ bağıntısıyla bulunur. Paralel kolların uçları arasındaki gerilim aynıdır.", "Eşdeğer direnç, paralel kollardaki en küçük dirençten de küçüktür.", ["paralel", "\\frac{1}{R_1}"]),
    ("elektrik_guc", "formül", "elektriksel güç", "Bir direncin harcadığı elektriksel güç $P = V \\cdot I = I^{2} R = \\frac{V^{2}}{R}$ bağıntılarıyla bulunur.", "Gücün birimi watt'tır.", ["V \\cdot I", "güç", "I^{2}"]),
    ("elektrik_enerji", "formül", "elektrik enerjisi", "Bir devre elemanının $t$ sürede harcadığı elektrik enerjisi $E = P \\cdot t = V \\cdot I \\cdot t$ olur.", "Elektrik faturalarında enerji kilowattsaat (kWh) ile ölçülür; 1 kWh = 3 600 000 J'dür.", ["P \\cdot t", "enerji"]),
    ("enerji_tuketimi", "kural", "kilowattsaat", "Gücü kilowatt cinsinden verilen bir cihazın saat cinsinden çalışma süresiyle çarpımı, tükettiği enerjiyi kilowattsaat olarak verir: $E = P \\cdot t$.", "1 kWh, gücü 1 kW olan cihazın 1 saatte tükettiği enerjidir.", ["P \\cdot t", "kwh"]),
    ("transformator", "formül", "transformatör", "İdeal bir transformatörde gerilimlerin oranı sarım sayılarının oranına eşittir: $\\frac{V_1}{V_2} = \\frac{N_1}{N_2}$.", "Sarım sayısı ikincil bobinde fazlaysa transformatör gerilimi yükseltir.", ["\\frac{N_1}{N_2}", "sarım"]),
    ("manyetik_kuvvet", "formül", "akım taşıyan tele etki eden manyetik kuvvet", "Manyetik alana dik yerleştirilmiş, $I$ akımı taşıyan $L$ uzunluğundaki tele etki eden kuvvet $F = B \\cdot I \\cdot L$ olur.", "Kuvvetin yönü sağ el kuralıyla bulunur; tel alana paralelse kuvvet sıfırdır.", ["B \\cdot I \\cdot L", "manyetik"]),
    ("dalga", "formül", "dalga denklemi", "Bir dalganın yayılma hızı, dalga boyu ile frekansının çarpımına eşittir: $v = \\lambda \\cdot f$.", "Dalganın hızı ortama bağlıdır; frekansı ise kaynağa bağlıdır ve ortam değişse de değişmez.", ["\\lambda \\cdot f", "dalga boyu"]),
    ("periyot", "tanım", "periyot ve frekans", "Bir tam salınım için geçen süreye periyot ($T$), birim zamandaki salınım sayısına frekans ($f$) denir: $f = \\frac{1}{T}$.", "Frekansın birimi hertz'dir (Hz).", ["\\frac{1}{T}", "periyot"]),
    ("frekans_tur", "kural", "tur sayısından frekans", "$t$ sürede $n$ tam tur atan bir cismin frekansı $f = \\frac{n}{t}$ olur.", "Frekans ve periyot birbirinin tersidir.", ["\\frac{n}{t}", "tur"]),
    ("yanki", "kural", "yankı", "Ses bir engelden yansıyıp geri döndüğünde yankı oluşur. Engele uzaklık $d = \\frac{v \\cdot t}{2}$ bağıntısıyla bulunur; $t$ sesin gidiş-dönüş süresidir.", "Ses gidip döndüğü için toplam yol uzaklığın iki katıdır.", ["\\frac{v \\cdot t}{2}", "yankı"]),
    ("kirilma_indisi", "formül", "kırılma indisi", "Bir ortamın kırılma indisi, ışığın boşluktaki hızının o ortamdaki hızına oranıdır: $n = \\frac{c}{v}$.", "Kırılma indisi büyük olan ortamda ışık daha yavaş ilerler.", ["\\frac{c}{v}", "kırılma"]),
    ("mercek", "formül", "ince mercek denklemi", "İnce mercekte cismin uzaklığı $d_c$, görüntünün uzaklığı $d_g$ ve odak uzaklığı $f$ arasında $\\frac{1}{f} = \\frac{1}{d_c} + \\frac{1}{d_g}$ ilişkisi vardır.", "İnce kenarlı (yakınsak) merceğin odak uzaklığı pozitif alınır.", ["\\frac{1}{f}", "mercek"]),
    ("mercek_gucu", "formül", "mercek gücü", "Bir merceğin gücü, metre cinsinden odak uzaklığının tersidir: $P = \\frac{1}{f}$. Mercek gücünün birimi diyoptridir.", "Odak uzaklığı kısa olan mercek ışığı daha çok kırar ve gücü daha büyüktür.", ["\\frac{1}{f}", "diyoptri"]),
    ("duz_ayna", "yasa", "yansıma kanunları", "Gelen ışın, yansıyan ışın ve normal aynı düzlemdedir; gelme açısı yansıma açısına eşittir.", "Düz aynada görüntü, cisimle aynı büyüklükte ve aynaya cisimle eşit uzaklıktadır.", ["yansıma", "gelme açısı", "ayna"]),
    ("aydinlanma", "formül", "aydınlanma şiddeti", "Noktasal bir kaynağın ışınlarının dik geldiği yüzeyin aydınlanma şiddeti $E = \\frac{I}{d^{2}}$ bağıntısıyla bulunur; birimi lükstür (lx).", "Kaynağa uzaklık iki katına çıkarsa aydınlanma dörtte birine iner.", ["\\frac{I}{d^{2}}", "aydınlanma"]),
    ("fotoelektrik", "formül", "fotoelektrik olayı", "Fotoelektrik olayında sökülen elektronun en büyük kinetik enerjisi, gelen fotonun enerjisinden metalin eşik enerjisinin çıkarılmasıyla bulunur: $E_k = E_{foton} - E_{eşik}$.", "Fotonun enerjisi eşik enerjisinden küçükse ışığın şiddeti ne kadar artırılırsa artırılsın elektron sökülmez.", ["eşik", "foton"]),
    ("yari_omur", "tanım", "yarı ömür", "Radyoaktif bir örnekteki çekirdeklerin yarısının bozunması için geçen süreye yarı ömür denir. $n$ yarı ömür sonunda kalan miktar $m = \\frac{m_0}{2^{n}}$ olur.", "Yarı ömür sıcaklık ve basınç gibi dış etkenlerle değişmez.", ["yarı ömür", "2^{n}"]),
]


def bilgi_havuzu(aile: str) -> list[str]:
    return BILGI_HAVUZU.get(aile, [aile])
