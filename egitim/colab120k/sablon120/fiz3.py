"""Adım 3 (Fizik) — 120K için yazılmış yeni Maarif formül aileleri (gaz ve akışkan, sıcaklık, elektrik alan ve sığa,
manyetik kuvvet, aydınlanma, momentum korunumu, bağıl hareket, enerji tüketimi). g = 10 m/s² alınır."""
from fractions import Fraction as F

from kayit import Kayit
from sablonlar.formul import kural_ailesi

KAYIT = Kayit("fizik", "FIZ")
K = KAYIT


def ri(r, a, b):
    return r.randint(a, b)


def secf(r, liste):
    return F(r.choice(liste))


U9A, U9E, U10, U11 = "3. Ünite: Akışkanlar", "4. Ünite: Enerji", "2. Ünite: Kuvvet ve Hareket", "5. Ünite: Elektrik ve Manyetizma"

kural_ailesi(K, ad="gaz_basinc", kod="FIZ-F12", sinif=9, unite=U9A, kazanim="Gaz basıncı (sabit sıcaklıkta)",
             degisken=dict(P1=("ilk basınç", "atm"), V1=("ilk hacim", "L"), P2=("son basınç", "atm"), V2=("son hacim", "L")),
             coz={"P2": ("P_1 V_1 = P_2 V_2", "P_2 = \\frac{{{P1} \\cdot {V1}}}{{{V2}}}"), "V2": ("P_1 V_1 = P_2 V_2", "V_2 = \\frac{{{P1} \\cdot {V1}}}{{{P2}}}"),
                  "V1": ("P_1 V_1 = P_2 V_2", "V_1 = \\frac{{{P2} \\cdot {V2}}}{{{P1}}}")},
             uret=lambda r: (lambda P1, P2, V2: dict(P1=P1, P2=P2, V2=V2, V1=F(P2 * V2, P1)))(ri(r, 1, 8), ri(r, 1, 8), ri(r, 2, 24)),
             kontrolcu=lambda v: v["P1"] != v["P2"] and F(v["V1"]).denominator in (1, 2, 4, 5, 10),
             baglam=["Sabit sıcaklıkta pistonlu bir kaptaki gaz için", "Sabit sıcaklıkta kapalı bir kaptaki hava için",
                     "Sabit sıcaklıkta ucu kapatılmış bir şırıngadaki hava için", "Sabit sıcaklıkta bir dalgıç tüpünden alınan hava için"])

kural_ailesi(K, ad="akis_hizi", kod="FIZ-F13", sinif=9, unite=U9A, kazanim="Akışkanlarda kesit alanı ve akış hızı",
             degisken=dict(A1=("geniş kesitin alanı", "cm²"), v1=("geniş kesitteki akış hızı", "m/s"), A2=("dar kesitin alanı", "cm²"), v2=("dar kesitteki akış hızı", "m/s")),
             coz={"v2": ("A_1 v_1 = A_2 v_2", "v_2 = \\frac{{{A1} \\cdot {v1}}}{{{A2}}}"), "A2": ("A_1 v_1 = A_2 v_2", "A_2 = \\frac{{{A1} \\cdot {v1}}}{{{v2}}}"),
                  "v1": ("A_1 v_1 = A_2 v_2", "v_1 = \\frac{{{A2} \\cdot {v2}}}{{{A1}}}")},
             uret=lambda r: (lambda A2, k, v1: dict(A2=A2, A1=A2 * k, v1=v1, v2=v1 * k))(ri(r, 2, 12), ri(r, 2, 5), ri(r, 1, 8)),
             baglam=["Su taşıyan ve bir bölümü daralan bir boru için", "Ucu daraltılmış bir bahçe hortumunda akan su için",
                     "Yatağı daralan bir kanaldaki su akışı için", "Bir sulama borusundaki sürekli akış için"])

kural_ailesi(K, ad="sicaklik_k", kod="FIZ-F15", sinif=9, unite=U9E, kazanim="Celsius ve Kelvin sıcaklık ölçekleri",
             degisken=dict(TK=("Kelvin ölçeğindeki sıcaklık", "K"), TC=("Celsius ölçeğindeki sıcaklık", "°C")),
             coz={"TK": ("T = t + 273", "T = {TC} + 273"), "TC": ("t = T - 273", "t = {TK} - 273")},
             uret=lambda r: (lambda c: dict(TC=c, TK=c + 273))(ri(r, 1, 150)),
             baglam=["Bir laboratuvar termometresinin ölçtüğü sıcaklık için", "Isıtılan bir metal çubuğun sıcaklığı için",
                     "Bir yaz günündeki hava sıcaklığı için", "Bir deney kabındaki suyun sıcaklığı için"])

kural_ailesi(K, ad="sicaklik_f", kod="FIZ-F15", sinif=9, unite=U9E, kazanim="Celsius ve Fahrenheit sıcaklık ölçekleri",
             degisken=dict(TF=("Fahrenheit ölçeğindeki sıcaklık", "°F"), TC=("Celsius ölçeğindeki sıcaklık", "°C")),
             coz={"TF": ("T_F = 1{,}8 \\cdot t + 32", "T_F = 1{{,}}8 \\cdot {TC} + 32"), "TC": ("t = \\frac{T_F - 32}{1{,}8}", "t = \\frac{{{TF} - 32}}{{1{{,}}8}}")},
             uret=lambda r: (lambda c: dict(TC=c, TF=F(9, 5) * c + 32))(5 * ri(r, 1, 30)),
             baglam=["Yurt dışından alınmış bir termometrenin ölçümü için", "Bir hava durumu raporundaki sıcaklık için",
                     "Bir fırının ayarlandığı sıcaklık için", "Bir hastanın vücut sıcaklığı ölçümü için"])

kural_ailesi(K, ad="enerji_korunum", kod="FIZ-F14", sinif=9, unite=U9E, kazanim="Mekanik enerjinin korunumu",
             degisken=dict(m=("cismin kütlesi", "kg"), h=("cismin bırakıldığı yükseklik", "m"), v=("cismin yere çarpma hızı", "m/s")),
             coz={"h": ("m g h = \\frac{1}{2} m v^{2} \\Rightarrow h = \\frac{v^{2}}{2g}", "h = \\frac{{{v}^{{2}}}}{{2 \\cdot 10}}"),
                  "v": ("m g h = \\frac{1}{2} m v^{2} \\Rightarrow v = \\sqrt{2gh}", "v = \\sqrt{{2 \\cdot 10 \\cdot {h}}}")},
             uret=lambda r: (lambda mm, v: dict(m=mm, v=v, h=F(v * v, 20)))(ri(r, 1, 20), 2 * ri(r, 1, 15)),
             baglam=["Sürtünmesiz ortamda serbest bırakılan bir taş için ($g = 10$ m/s²)", "Hava direncinin önemsenmediği bir düşme deneyinde ($g = 10$ m/s²)",
                     "Bir binanın çatısından serbest bırakılan bir top için ($g = 10$ m/s²)", "Sürtünmesiz ortamda düşen bir saksı için ($g = 10$ m/s²)"])

kural_ailesi(K, ad="manyetik_kuvvet", kod="FIZ-F19", sinif=11, unite=U11, kazanim="Akım taşıyan tele etki eden manyetik kuvvet",
             degisken=dict(Fm=("tele etki eden manyetik kuvvet", "N"), B=("manyetik alan şiddeti", "T"), I=("telden geçen akım", "A"), L=("telin alan içindeki uzunluğu", "m")),
             coz={"Fm": ("F = B \\cdot I \\cdot L", "F = {B} \\cdot {I} \\cdot {L}"), "B": ("B = \\frac{F}{I L}", "B = \\frac{{{Fm}}}{{{I} \\cdot {L}}}"),
                  "I": ("I = \\frac{F}{B L}", "I = \\frac{{{Fm}}}{{{B} \\cdot {L}}}"), "L": ("L = \\frac{F}{B I}", "L = \\frac{{{Fm}}}{{{B} \\cdot {I}}}")},
             uret=lambda r: (lambda B, I, L: dict(B=B, I=I, L=L, Fm=B * I * L))(secf(r, [F(1, 10), F(1, 5), F(1, 2), 1, 2, 3]), ri(r, 1, 12), secf(r, [F(1, 2), 1, 2, 3, 4])),
             baglam=["Manyetik alana dik yerleştirilmiş akım taşıyan bir tel için", "Bir elektrik motorunun bobinindeki düz tel parçası için",
                     "Mıknatısın kutupları arasına dik konmuş akım taşıyan bir tel için"])

kural_ailesi(K, ad="elektrik_alan", kod="FIZ-F17", sinif=11, unite=U11, kazanim="Paralel levhalar arasındaki düzgün elektrik alan",
             degisken=dict(E=("levhalar arasındaki elektrik alan şiddeti", "V/m"), V=("levhalar arasındaki potansiyel farkı", "V"), d=("levhalar arası uzaklık", "m")),
             coz={"E": ("E = \\frac{V}{d}", "E = \\frac{{{V}}}{{{d}}}"), "V": ("V = E \\cdot d", "V = {E} \\cdot {d}"), "d": ("d = \\frac{V}{E}", "d = \\frac{{{V}}}{{{E}}}")},
             uret=lambda r: (lambda d, V: dict(d=d, V=V, E=V / d))(secf(r, [F(1, 10), F(1, 5), F(1, 4), F(1, 2), 1, 2]), 10 * ri(r, 1, 30)),
             baglam=["Yüklü iki paralel iletken levhadan oluşan bir düzenek için", "Bir laboratuvardaki paralel levhalı deney düzeneği için",
                     "Bir üretecin uçlarına bağlanmış iki paralel levha için", "Aralarında hava bulunan iki paralel levha için"])

kural_ailesi(K, ad="kondansator", kod="FIZ-F17", sinif=11, unite=U11, kazanim="Sığa, yük ve gerilim ilişkisi",
             degisken=dict(Q=("kondansatörde depolanan yük", "μC"), C=("kondansatörün sığası", "μF"), V=("kondansatörün uçları arasındaki gerilim", "V")),
             coz={"Q": ("Q = C \\cdot V", "Q = {C} \\cdot {V}"), "C": ("C = \\frac{Q}{V}", "C = \\frac{{{Q}}}{{{V}}}"), "V": ("V = \\frac{Q}{C}", "V = \\frac{{{Q}}}{{{C}}}")},
             uret=lambda r: (lambda C, V: dict(C=C, V=V, Q=C * V))(ri(r, 1, 25), ri(r, 2, 30)),
             baglam=["Bir fotoğraf makinesinin flaş devresindeki kondansatör için", "Bir üretece bağlanarak yüklenen kondansatör için",
                     "Bir elektronik devre kartındaki kondansatör için", "Laboratuvarda yüklenen bir kondansatör için"])

kural_ailesi(K, ad="aydinlanma", kod="FIZ-F21", sinif=10, unite="6. Ünite: Dalgalar, Optik ve Madde ve Doğası", kazanim="Işık şiddeti ve aydınlanma",
             degisken=dict(E=("yüzeyin aydınlanma şiddeti", "lx"), I=("kaynağın ışık şiddeti", "cd"), d=("kaynağın yüzeye uzaklığı", "m")),
             coz={"E": ("E = \\frac{I}{d^{2}}", "E = \\frac{{{I}}}{{{d}^{{2}}}}"), "I": ("I = E \\cdot d^{2}", "I = {E} \\cdot {d}^{{2}}"), "d": ("d = \\sqrt{\\frac{I}{E}}", "d = \\sqrt{{\\frac{{{I}}}{{{E}}}}}")},
             uret=lambda r: (lambda d, E: dict(d=d, E=E, I=E * d * d))(ri(r, 1, 6), ri(r, 2, 50)),
             baglam=["Işığı yüzeye dik gelen noktasal bir lamba için", "Bir masa lambasının dik olarak aydınlattığı kitap için",
                     "Sahnedeki noktasal bir ışık kaynağının dik aydınlattığı perde için", "Bir sokak lambasının hemen altındaki yatay levha için"])

kural_ailesi(K, ad="fren_mesafesi", kod="FIZ-F14", sinif=10, unite=U9E, kazanim="İş-enerji ilişkisi: durma mesafesi",
             degisken=dict(m=("aracın kütlesi", "kg"), v=("aracın ilk hızı", "m/s"), Ff=("sabit fren kuvveti", "N"), d=("durma mesafesi", "m")),
             coz={"d": ("F \\cdot d = \\frac{1}{2} m v^{2}", "d = \\frac{{{m} \\cdot {v}^{{2}}}}{{2 \\cdot {Ff}}}"), "Ff": ("F \\cdot d = \\frac{1}{2} m v^{2}", "F = \\frac{{{m} \\cdot {v}^{{2}}}}{{2 \\cdot {d}}}")},
             uret=lambda r: (lambda mm, v, d: dict(m=mm, v=v, d=d, Ff=F(mm * v * v, 2 * d)))(100 * ri(r, 5, 20), 2 * ri(r, 3, 15), ri(r, 5, 60)),
             kontrolcu=lambda v: v["Ff"].denominator == 1,
             baglam=["Yatay yolda fren yaparak duran bir otomobil için", "Kırmızı ışıkta fren yapan bir minibüs için",
                     "Pistte fren yaparak duran bir yarış aracı için", "Yatay yolda frene basan bir kamyonet için"])

kural_ailesi(K, ad="enerji_tuketimi", kod="FIZ-F19", sinif=10, unite=U11, kazanim="Elektrikli cihazların enerji tüketimi (kWh)",
             degisken=dict(E=("tüketilen elektrik enerjisi", "kWh"), P=("cihazın gücü", "kW"), t=("çalışma süresi", "saat")),
             coz={"E": ("E = P \\cdot t", "E = {P} \\cdot {t}"), "P": ("P = \\frac{E}{t}", "P = \\frac{{{E}}}{{{t}}}"), "t": ("t = \\frac{E}{P}", "t = \\frac{{{E}}}{{{P}}}")},
             uret=lambda r: (lambda P, t: dict(P=P, t=t, E=P * t))(secf(r, [F(1, 2), 1, F(3, 2), 2, F(5, 2), 3, 4]), ri(r, 1, 12)),
             baglam=["Evde çalışan bir elektrikli ısıtıcı için", "Bir çamaşır makinesinin çalışması için", "Bir klimanın bir gündeki çalışması için",
                     "Bir elektrikli fırının kullanımı için"])

kural_ailesi(K, ad="yapisik_carpisma", kod="FIZ-F10", sinif=11, unite=U10, kazanim="Momentumun korunumu: tam esnek olmayan çarpışma",
             degisken=dict(m1=("hareketli cismin kütlesi", "kg"), v1=("hareketli cismin ilk hızı", "m/s"), m2=("duran cismin kütlesi", "kg"), v=("çarpışmadan sonraki ortak hız", "m/s")),
             coz={"v": ("m_1 v_1 = (m_1 + m_2) v", "v = \\frac{{{m1} \\cdot {v1}}}{{{m1} + {m2}}}"), "v1": ("m_1 v_1 = (m_1 + m_2) v", "v_1 = \\frac{{({m1} + {m2}) \\cdot {v}}}{{{m1}}}")},
             uret=lambda r: (lambda m1, m2, v: dict(m1=m1, m2=m2, v=v, v1=F((m1 + m2) * v, m1)))(ri(r, 1, 12), ri(r, 1, 12), ri(r, 1, 10)),
             baglam=["Sürtünmesiz yatay rayda duran vagona çarpıp ona yapışan bir vagon için", "Buz üzerinde duran kızağa çarpıp onunla birlikte kayan bir kızak için",
                     "Sürtünmesiz masada duran bloğa çarpıp yapışan bir blok için", "Duran bir arabaya çarpıp onunla kenetlenen oyuncak araba için"])

kural_ailesi(K, ad="hooke", kod="FIZ-F07", sinif=9, unite=U10, kazanim="Yay kuvveti (Hooke yasası)",
             degisken=dict(Fy=("yaya uygulanan kuvvet", "N"), k=("yay sabiti", "N/m"), x=("yaydaki uzama miktarı", "m")),
             coz={"Fy": ("F = k \\cdot x", "F = {k} \\cdot {x}"), "k": ("k = \\frac{F}{x}", "k = \\frac{{{Fy}}}{{{x}}}"), "x": ("x = \\frac{F}{k}", "x = \\frac{{{Fy}}}{{{k}}}")},
             uret=lambda r: (lambda k, x: dict(k=k, x=x, Fy=k * x))(10 * ri(r, 1, 60), secf(r, [F(1, 100), F(1, 50), F(1, 20), F(1, 10), F(1, 5), F(1, 4), F(1, 2)])),
             baglam=["Ucuna yük asılan esnek bir yay için", "Bir dinamometrenin içindeki yay için", "Yatay düzlemde çekilen bir yay için", "Bir oyuncak tabancanın yayı için"])

kural_ailesi(K, ad="mercek_gucu", kod="FIZ-F21", sinif=11, unite="6. Ünite: Dalgalar, Optik ve Madde ve Doğası", kazanim="Mercek gücü ve odak uzaklığı",
             degisken=dict(P=("merceğin gücü", "diyoptri"), f=("merceğin odak uzaklığı", "m")),
             coz={"P": ("P = \\frac{1}{f}", "P = \\frac{{1}}{{{f}}}"), "f": ("f = \\frac{1}{P}", "f = \\frac{{1}}{{{P}}}")},
             uret=lambda r: (lambda f: dict(f=f, P=1 / f))(secf(r, [F(1, n) for n in range(1, 21)] + [F(n, 10) for n in range(1, 21)])),
             baglam=["Bir gözlük camında kullanılan ince kenarlı mercek için", "Bir büyütecin ince kenarlı merceği için",
                     "Bir fotoğraf makinesindeki ince kenarlı mercek için", "Bir laboratuvarda kullanılan ince kenarlı mercek için"])

kural_ailesi(K, ad="bagil_hiz", kod="FIZ-F03", sinif=10, unite=U10, kazanim="Bağıl hareket (aynı doğrultuda)",
             degisken=dict(vb=("A'nın B'ye göre hızının büyüklüğü", "m/s"), vA=("A'nın yere göre hızı", "m/s"), vB=("B'nin yere göre hızı", "m/s")),
             coz={"vb": ("v_{AB} = v_A - v_B", "v_{{AB}} = {vA} - {vB}"), "vA": ("v_A = v_{AB} + v_B", "v_A = {vb} + {vB}")},
             uret=lambda r: (lambda vB, fark: dict(vB=vB, vA=vB + fark, vb=fark))(ri(r, 3, 30), ri(r, 1, 25)),
             baglam=["Aynı yönde giden iki araçtan hızlı olan A ve yavaş olan B için", "Aynı yönde koşan iki atletten öndeki A ve arkadaki B için",
                     "Aynı yönde yüzen iki yüzücüden hızlı olan A ve yavaş olan B için", "Paralel raylarda aynı yönde giden A ve B trenleri için"])

kural_ailesi(K, ad="akinti", kod="FIZ-F03", sinif=10, unite=U10, kazanim="Akıntı yönünde hareket eden kayık",
             degisken=dict(vk=("kayığın suya göre hızı", "m/s"), va=("akıntının hızı", "m/s"), t=("hareket süresi", "s"), d=("kayığın akıntı yönünde aldığı yol", "m")),
             coz={"t": ("t = \\frac{d}{v_k + v_a}", "t = \\frac{{{d}}}{{{vk} + {va}}}"), "d": ("d = (v_k + v_a) \\cdot t", "d = ({vk} + {va}) \\cdot {t}")},
             uret=lambda r: (lambda vk, va, t: dict(vk=vk, va=va, t=t, d=(vk + va) * t))(ri(r, 2, 9), ri(r, 1, 5), ri(r, 5, 60)),
             baglam=["Nehirde akıntıyla aynı yönde ilerleyen bir kayık için", "Akıntı yönünde kürek çeken bir sporcu için",
                     "Irmakta akıntıyla aynı yönde giden bir sal için", "Kanal boyunca akıntı yönünde ilerleyen bir tekne için"])

kural_ailesi(K, ad="yuk_paylasimi", kod="FIZ-F17", sinif=10, unite=U11, kazanim="Özdeş iletken kürelerde yük paylaşımı",
             degisken=dict(q=("dokunmadan sonra her bir kürenin yükü", "μC"), q1=("K küresinin ilk yükü", "μC"), q2=("L küresinin ilk yükü", "μC")),
             coz={"q": ("q = \\frac{q_1 + q_2}{2}", "q = \\frac{{{q1} + {q2}}}{{2}}"), "q2": ("q_2 = 2q - q_1", "q_2 = 2 \\cdot {q} - {q1}")},
             uret=lambda r: (lambda q1, q2: dict(q1=q1, q2=q2, q=F(q1 + q2, 2)))(ri(r, 1, 40), ri(r, 1, 40)),
             kontrolcu=lambda v: v["q1"] != v["q2"],
             baglam=["Özdeş ve pozitif yüklü iki iletken küre birbirine dokundurulup ayrıldığında", "Yalıtkan ayaklar üzerindeki özdeş iki metal küre birbirine değdirilip ayrıldığında",
                     "Pozitif yüklü özdeş iki iletken küre bir süre temas ettirildiğinde", "Özdeş iki iletken top birbirine dokundurulup ayrıldığında"])

U1 = "1. Ünite: Fizik Bilimi ve Nicelikler"
_DIK = [(3, 4, 5), (5, 12, 13), (8, 15, 17), (7, 24, 25), (20, 21, 29), (9, 40, 41)]

kural_ailesi(K, ad="birim_hiz", kod="FIZ-F01", sinif=9, unite=U1, kazanim="Hız birimlerinin dönüşümü (km/h ve m/s)",
             degisken=dict(vms=("hızın m/s cinsinden değeri", "m/s"), vkmh=("hızın km/h cinsinden değeri", "km/h")),
             coz={"vms": ("v_{m/s} = \\frac{v_{km/h}}{3{,}6}", "v = \\frac{{{vkmh}}}{{3{{,}}6}}"), "vkmh": ("v_{km/h} = 3{,}6 \\cdot v_{m/s}", "v = 3{{,}}6 \\cdot {vms}")},
             uret=lambda r: (lambda k: dict(vms=F(5 * k, 2), vkmh=9 * k))(ri(r, 1, 40)),
             baglam=["Otoyolda giden bir otomobil için", "Raylarda ilerleyen bir hızlı tren için", "Bir atletin koşu hızı için", "Bir meteoroloji istasyonunun ölçtüğü rüzgâr hızı için"])

kural_ailesi(K, ad="vektor_dik", kod="FIZ-F02", sinif=9, unite=U1, kazanim="Dik iki vektörün bileşkesi",
             degisken=dict(R=("bileşke kuvvetin büyüklüğü", "N"), F1=("birinci kuvvetin büyüklüğü", "N"), F2=("ikinci kuvvetin büyüklüğü", "N")),
             coz={"R": ("R = \\sqrt{F_1^{2} + F_2^{2}}", "R = \\sqrt{{{F1}^{{2}} + {F2}^{{2}}}}"), "F2": ("F_2 = \\sqrt{R^{2} - F_1^{2}}", "F_2 = \\sqrt{{{R}^{{2}} - {F1}^{{2}}}}")},
             uret=lambda r: (lambda t, k, ters: dict(F1=k * t[1 if ters else 0], F2=k * t[0 if ters else 1], R=k * t[2]))(r.choice(_DIK), ri(r, 1, 8), r.random() < 0.5),
             baglam=["Bir cisme aralarındaki açı $90^\\circ$ olan iki kuvvet etki ettiğinde", "Birbirine dik iki iple çekilen bir sandık için",
                     "Birbirine dik doğrultularda çekilen bir halka için", "Biri doğuya, diğeri kuzeye yönelmiş iki kuvvetin etki ettiği bir cisim için"])

kural_ailesi(K, ad="vektor_bilesen", kod="FIZ-F02", sinif=9, unite=U1, kazanim="Bir kuvveti bileşenlerine ayırma",
             degisken=dict(F=("kuvvetin büyüklüğü", "N"), Fx=("kuvvetin yatay bileşeni", "N"), Fy=("kuvvetin düşey bileşeni", "N")),
             coz={"Fx": ("F_x = F \\cdot \\cos 37^\\circ", "F_x = {F} \\cdot 0{{,}}8"), "Fy": ("F_y = F \\cdot \\sin 37^\\circ", "F_y = {F} \\cdot 0{{,}}6"),
                  "F": ("F = \\frac{F_x}{\\cos 37^\\circ}", "F = \\frac{{{Fx}}}{{0{{,}}8}}")},
             uret=lambda r: (lambda k: dict(F=5 * k, Fx=4 * k, Fy=3 * k))(ri(r, 1, 40)),
             baglam=["Yatayla $37^\\circ$ açı yapacak biçimde çekilen bir kızak için ($\\sin 37^\\circ = 0{,}6$, $\\cos 37^\\circ = 0{,}8$)",
                     "Yatayla $37^\\circ$ açı yapan bir iple çekilen bavul için ($\\sin 37^\\circ = 0{,}6$, $\\cos 37^\\circ = 0{,}8$)",
                     "Yatayla $37^\\circ$ açı yapan bir kuvvetle itilen çim biçme makinesi için ($\\sin 37^\\circ = 0{,}6$, $\\cos 37^\\circ = 0{,}8$)",
                     "Yatayla $37^\\circ$ açı yapan bir halatla çekilen kayık için ($\\sin 37^\\circ = 0{,}6$, $\\cos 37^\\circ = 0{,}8$)"])
