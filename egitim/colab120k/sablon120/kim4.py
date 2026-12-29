"""Adım 4 (Kimya) — 120K için yazılmış müfredat düzeyi sayısal aileler: atom ve periyodik sistem, mol, stokiyometri,
gazlar, çözeltiler, koligatif özellikler, tepkime enerjisi, hız, denge, asit-baz ve elektrokimya.
Atom kütleleri soruda verilir ya da H = 1, C = 12, N = 14, O = 16, Mg = 24, Ca = 40, Cu = 64 alınır. Normal koşullarda 1 mol gaz 22,4 L.
"""
import math
import re
from fractions import Fraction as F

from cekirdek import Soru, m, sayi
from kayit import Kayit, Tekrar
from sablonlar.formul import fs, kural_ailesi

KAYIT = Kayit("kimya", "KIM")
K = KAYIT
U1, U2, U3, U4 = ("1. Ünite: Atom, Periyodik Sistem ve Etkileşimler", "2. Ünite: Maddenin Hâlleri, Gazlar ve Çözeltiler",
                  "3. Ünite: Kimyasal Tepkimeler ve Hesaplamalar", "4. Ünite: Tepkimelerde Enerji, Hız, Denge ve Elektrokimya")


def ka(*a, **k):
    """Her formül ailesine iki tablo görseli formu (deney/ölçüm tablosu) eklenir."""
    k.setdefault("sekil_sayisi", 2)
    return kural_ailesi(*a, **k)


def ri(r, a, b):
    return r.randint(a, b)


def secf(r, liste):
    return F(r.choice(liste))


KESIR = [F(1, 10), F(1, 5), F(1, 4), F(2, 5), F(1, 2), 1, F(3, 2), 2, F(5, 2), 3, 4, 5]
MA = [2, 16, 17, 18, 28, 30, 32, 40, 44, 46, 56, 58, 64, 80, 98, 100, 120, 180]

# ------------------------------------------------------------------ mol kavramı (K08)
ka(K, ad="mol_kutle", kod="KIM-K08", sinif=10, unite=U3, kazanim="Mol, kütle ve mol kütlesi ilişkisi",
             degisken=dict(m=("maddenin kütlesi", "g"), Ma=("maddenin mol kütlesi", "g/mol"), n=("maddenin mol sayısı", "mol")),
             coz={"m": ("m = n \\cdot M_A", "m = {n} \\cdot {Ma}"), "n": ("n = \\frac{m}{M_A}", "n = \\frac{{{m}}}{{{Ma}}}"), "Ma": ("M_A = \\frac{m}{n}", "M_A = \\frac{{{m}}}{{{n}}}")},
             uret=lambda r: (lambda Ma, n: dict(Ma=Ma, n=n, m=Ma * n))(r.choice(MA), secf(r, KESIR)),
             baglam=["Laboratuvarda tartılan saf bir madde örneği için", "Bir deneyde kullanılan saf bileşik için", "Kapalı bir kaptaki saf madde için", "Bir öğrencinin tarttığı saf katı örnek için"],
             sekil_sayisi=2)

ka(K, ad="mol_hacim", kod="KIM-K08", sinif=10, unite=U3, kazanim="Normal koşullarda gazların molar hacmi",
             degisken=dict(V=("gazın normal koşullardaki hacmi", "L"), n=("gazın mol sayısı", "mol")),
             coz={"V": ("V = n \\cdot 22{,}4", "V = {n} \\cdot 22{{,}}4"), "n": ("n = \\frac{V}{22{,}4}", "n = \\frac{{{V}}}{{22{{,}}4}}")},
             uret=lambda r: (lambda n: dict(n=n, V=n * F(112, 5)))(F(ri(r, 1, 40), 4)),
             baglam=["Normal koşullarda (0 °C, 1 atm) bir kaptaki ideal gaz için", "Normal koşullarda toplanan bir gaz örneği için",
                     "Normal koşullarda bir balona doldurulan gaz için", "Normal koşullarda bir şırıngadaki gaz için"])

# ------------------------------------------------------------------ çözeltiler (K06, K07)
ka(K, ad="molarite", kod="KIM-K06", sinif=10, unite=U2, kazanim="Molar derişim",
             degisken=dict(M=("çözeltinin molar derişimi", "M"), n=("çözünen madde miktarı", "mol"), V=("çözeltinin hacmi", "L")),
             coz={"M": ("M = \\frac{n}{V}", "M = \\frac{{{n}}}{{{V}}}"), "n": ("n = M \\cdot V", "n = {M} \\cdot {V}"), "V": ("V = \\frac{n}{M}", "V = \\frac{{{n}}}{{{M}}}")},
             uret=lambda r: (lambda M, V: dict(M=M, V=V, n=M * V))(secf(r, KESIR), secf(r, [F(1, 10), F(1, 5), F(1, 4), F(1, 2), 1, 2, F(5, 2), 4])),
             baglam=["Saf suda bir tuz çözülerek hazırlanan çözelti için", "Bir laboratuvarda hazırlanan sulu çözelti için", "Ölçülü balonda hazırlanan bir çözelti için",
                     "Bir öğrencinin hazırladığı şeker çözeltisi için"], sekil_sayisi=2)

ka(K, ad="molarite_kutle", kod="KIM-K06", sinif=10, unite=U2, kazanim="Kütleden molar derişim hesabı",
             degisken=dict(m=("çözünen maddenin kütlesi", "g"), Ma=("çözünenin mol kütlesi", "g/mol"), V=("çözeltinin hacmi", "L"), M=("çözeltinin molar derişimi", "M")),
             coz={"M": ("M = \\frac{m}{M_A \\cdot V}", "M = \\frac{{{m}}}{{{Ma} \\cdot {V}}}"), "m": ("m = M \\cdot M_A \\cdot V", "m = {M} \\cdot {Ma} \\cdot {V}")},
             uret=lambda r: (lambda Ma, M, V: dict(Ma=Ma, M=M, V=V, m=Ma * M * V))(r.choice([40, 58, 74, 100, 106, 120, 180]), secf(r, KESIR[:9]), secf(r, [F(1, 10), F(1, 5), F(1, 2), 1, 2])),
             baglam=["Saf suda katı bir madde çözülerek hazırlanan çözelti için", "Bir ölçülü balonda hazırlanan sulu çözelti için",
                     "Laboratuvarda hazırlanan bir tuz çözeltisi için", "Bir deneyde kullanılan sulu çözelti için"])

ka(K, ad="kutlece_yuzde", kod="KIM-K06", sinif=9, unite=U2, kazanim="Kütlece yüzde derişim",
             degisken=dict(y=("kütlece yüzde derişimi (%)", ""), mc=("çözünen madde kütlesi", "g"), ms=("çözelti kütlesi", "g")),
             coz={"y": ("\\% = \\frac{m_{çözünen}}{m_{çözelti}} \\cdot 100", "\\% = \\frac{{{mc}}}{{{ms}}} \\cdot 100"),
                  "mc": ("m_{çözünen} = \\frac{\\% \\cdot m_{çözelti}}{100}", "m = \\frac{{{y} \\cdot {ms}}}{{100}}"),
                  "ms": ("m_{çözelti} = \\frac{m_{çözünen} \\cdot 100}{\\%}", "m = \\frac{{{mc} \\cdot 100}}{{{y}}}")},
             uret=lambda r: (lambda y, ms: dict(y=y, ms=ms, mc=F(y * ms, 100)))(r.choice([2, 4, 5, 8, 10, 12, 15, 20, 25, 30, 40]), 20 * ri(r, 1, 30)),
             baglam=["Şeker ve sudan oluşan bir çözelti için", "Tuzlu sudan oluşan bir çözelti için", "Bir sulu çözelti örneği için", "Laboratuvarda hazırlanan bir çözelti için"],
             sekil_sayisi=2)

ka(K, ad="seyreltme", kod="KIM-K06", sinif=10, unite=U2, kazanim="Çözeltilerin seyreltilmesi",
             degisken=dict(M1=("ilk derişim", "M"), V1=("ilk hacim", "mL"), M2=("son derişim", "M"), V2=("son hacim", "mL")),
             coz={"M2": ("M_1 V_1 = M_2 V_2", "M_2 = \\frac{{{M1} \\cdot {V1}}}{{{V2}}}"), "V2": ("M_1 V_1 = M_2 V_2", "V_2 = \\frac{{{M1} \\cdot {V1}}}{{{M2}}}"),
                  "V1": ("M_1 V_1 = M_2 V_2", "V_1 = \\frac{{{M2} \\cdot {V2}}}{{{M1}}}")},
             uret=lambda r: (lambda M1, V1, k: dict(M1=M1, V1=V1, V2=V1 * k, M2=M1 / k))(secf(r, [F(1, 2), 1, 2, 3, 4, 5, 6]), 10 * ri(r, 1, 30), ri(r, 2, 5)),
             baglam=["Bir çözeltiye saf su eklenerek seyreltildiğinde", "Derişik bir çözelti saf suyla seyreltildiğinde",
                     "Stok çözeltiden saf suyla seyreltik çözelti hazırlanırken", "Bir tuz çözeltisine aynı sıcaklıkta saf su eklendiğinde"], sekil_sayisi=2)

ka(K, ad="karistirma", kod="KIM-K06", sinif=10, unite=U2, kazanim="Aynı maddenin çözeltilerinin karıştırılması",
             degisken=dict(Ms=("karışımın derişimi", "M"), M1=("1. çözeltinin derişimi", "M"), V1=("1. çözeltinin hacmi", "mL"), M2=("2. çözeltinin derişimi", "M"), V2=("2. çözeltinin hacmi", "mL")),
             coz={"Ms": ("M_s = \\frac{M_1 V_1 + M_2 V_2}{V_1 + V_2}", "M_s = \\frac{{{M1} \\cdot {V1} + {M2} \\cdot {V2}}}{{{V1} + {V2}}}")},
             uret=lambda r: (lambda M1, V1, M2, V2: dict(M1=M1, V1=V1, M2=M2, V2=V2, Ms=F(M1 * V1 + M2 * V2, V1 + V2)))(ri(r, 1, 6), 50 * ri(r, 1, 8), ri(r, 1, 6), 50 * ri(r, 1, 8)),
             kontrolcu=lambda v: v["M1"] != v["M2"],
             baglam=["Aynı tuzun iki farklı sulu çözeltisi karıştırıldığında", "Aynı maddenin derişimleri farklı iki çözeltisi karıştırıldığında",
                     "Bir şekerin iki farklı sulu çözeltisi bir kapta birleştirildiğinde", "Aynı çözünenin iki çözeltisi karıştırıldığında"])

ka(K, ad="ppm", kod="KIM-K06", sinif=9, unite=U2, kazanim="ppm cinsinden derişim",
             degisken=dict(p=("çözeltinin derişimi", "ppm"), mg=("çözünen madde kütlesi", "mg"), kg=("çözelti kütlesi", "kg")),
             coz={"p": ("ppm = \\frac{m_{çözünen} (mg)}{m_{çözelti} (kg)}", "ppm = \\frac{{{mg}}}{{{kg}}}"), "mg": ("m_{çözünen} = ppm \\cdot m_{çözelti}", "m = {p} \\cdot {kg}"),
                  "kg": ("m_{çözelti} = \\frac{m_{çözünen}}{ppm}", "m = \\frac{{{mg}}}{{{p}}}")},
             uret=lambda r: (lambda p, kg: dict(p=p, kg=kg, mg=p * kg))(r.choice([1, 2, 4, 5, 8, 10, 20, 25, 40, 50]), secf(r, [F(1, 2), 1, 2, 4, 5, 10, 20])),
             baglam=["Bir içme suyu örneğindeki çözünmüş mineral için", "Bir göl suyundaki çözünmüş madde için", "Bir çeşme suyundaki iyon derişimi için",
                     "Bir akarsudan alınan su örneği için"])

ka(K, ad="donma_alcalmasi", kod="KIM-K07", sinif=10, unite=U2, kazanim="Donma noktası alçalması",
             degisken=dict(dT=("donma noktası alçalması", "°C"), Kd=("çözücünün donma noktası alçalma sabiti", "°C/molal"), mo=("çözeltinin molalitesi", "molal"),
                           i=("çözünenin bir biriminden oluşan tanecik sayısı", "")),
             coz={"dT": ("\\Delta T_d = K_d \\cdot m \\cdot i", "\\Delta T = {Kd} \\cdot {mo} \\cdot {i}"), "mo": ("m = \\frac{\\Delta T_d}{K_d \\cdot i}", "m = \\frac{{{dT}}}{{{Kd} \\cdot {i}}}")},
             uret=lambda r: (lambda Kd, mo, i: dict(Kd=Kd, mo=mo, i=i, dT=Kd * mo * i))(r.choice([2, 3, 4, 5]), secf(r, [F(1, 10), F(1, 5), F(1, 4), F(1, 2), 1, F(3, 2), 2]), r.choice([1, 2, 3])),
             baglam=["Donma noktası alçalma sabiti verilen bir çözücüde hazırlanan çözelti için", "Bir çözücüde uçucu olmayan bir madde çözüldüğünde",
                     "Kış aylarında yollara serpilen tuzun etkisini modelleyen bir deneyde", "Bir çözücüye uçucu olmayan bir çözünen eklendiğinde"])

ka(K, ad="cozunurluk", kod="KIM-K07", sinif=10, unite=U2, kazanim="Çözünürlük",
             degisken=dict(mc=("çözünebilen en fazla madde kütlesi", "g"), msu=("su kütlesi", "g"), s=("maddenin bu sıcaklıktaki çözünürlüğü", "g/100 g su")),
             coz={"mc": ("m = \\frac{s \\cdot m_{su}}{100}", "m = \\frac{{{s} \\cdot {msu}}}{{100}}"), "msu": ("m_{su} = \\frac{100 \\cdot m}{s}", "m_{{su}} = \\frac{{100 \\cdot {mc}}}{{{s}}}"),
                  "s": ("s = \\frac{100 \\cdot m}{m_{su}}", "s = \\frac{{100 \\cdot {mc}}}{{{msu}}}")},
             uret=lambda r: (lambda s, msu: dict(s=s, msu=msu, mc=F(s * msu, 100)))(r.choice([5, 10, 15, 20, 25, 30, 36, 40, 50, 60, 80]), 50 * ri(r, 1, 12)),
             baglam=["Belirli bir sıcaklıkta doymuş çözelti hazırlanırken", "Sabit sıcaklıkta bir tuzun suda çözünmesi için", "Bir şekerin belirli sıcaklıkta suda çözünmesi için",
                     "Sabit sıcaklıkta doygun bir çözelti için"], sekil_sayisi=2)

# ------------------------------------------------------------------ gazlar (K05)
ka(K, ad="avogadro", kod="KIM-K05", sinif=10, unite=U2, kazanim="Avogadro yasası (sabit P ve T)",
             degisken=dict(V1=("ilk hacim", "L"), n1=("ilk mol sayısı", "mol"), V2=("son hacim", "L"), n2=("son mol sayısı", "mol")),
             coz={"V2": ("\\frac{V_1}{n_1} = \\frac{V_2}{n_2}", "V_2 = \\frac{{{V1} \\cdot {n2}}}{{{n1}}}"), "n2": ("\\frac{V_1}{n_1} = \\frac{V_2}{n_2}", "n_2 = \\frac{{{n1} \\cdot {V2}}}{{{V1}}}"),
                  "V1": ("\\frac{V_1}{n_1} = \\frac{V_2}{n_2}", "V_1 = \\frac{{{V2} \\cdot {n1}}}{{{n2}}}")},
             uret=lambda r: (lambda n1, n2, k: dict(n1=n1, n2=n2, V1=n1 * k, V2=n2 * k))(secf(r, KESIR[2:10]), secf(r, KESIR[2:10]), ri(r, 2, 20)),
             kontrolcu=lambda v: v["n1"] != v["n2"],
             baglam=["Sabit basınç ve sıcaklıkta esnek bir balondaki gaz için", "Sabit basınç ve sıcaklıkta pistonlu bir kaba gaz eklendiğinde",
                     "Sabit sıcaklık ve basınçta bir şişirme deneyinde", "Sabit basınç ve sıcaklıkta bir kaptaki gaz için"])

ka(K, ad="charles", kod="KIM-K05", sinif=10, unite=U2, kazanim="Charles yasası (sabit basınç)",
             degisken=dict(V1=("ilk hacim", "L"), T1=("ilk mutlak sıcaklık", "K"), V2=("son hacim", "L"), T2=("son mutlak sıcaklık", "K")),
             coz={"V2": ("\\frac{V_1}{T_1} = \\frac{V_2}{T_2}", "V_2 = \\frac{{{V1} \\cdot {T2}}}{{{T1}}}"), "T2": ("\\frac{V_1}{T_1} = \\frac{V_2}{T_2}", "T_2 = \\frac{{{T1} \\cdot {V2}}}{{{V1}}}"),
                  "V1": ("\\frac{V_1}{T_1} = \\frac{V_2}{T_2}", "V_1 = \\frac{{{V2} \\cdot {T1}}}{{{T2}}}")},
             uret=lambda r: (lambda T1, T2, V1: dict(T1=T1, T2=T2, V1=V1, V2=F(V1 * T2, T1)))(100 * ri(r, 2, 8), 100 * ri(r, 2, 8), ri(r, 2, 24)),
             kontrolcu=lambda v: v["T1"] != v["T2"] and F(v["V2"]).denominator in (1, 2, 4, 5, 10),
             baglam=["Sabit basınçta pistonlu bir kaptaki gazın sıcaklığı değiştirildiğinde", "Sabit basınçta esnek bir balondaki gaz için",
                     "Sabit basınçta sıcaklığı değiştirilen bir gaz örneği için", "Sabit basınçta esnek bir kaptaki gaz için"], sekil_sayisi=2)

ka(K, ad="gay_lussac", kod="KIM-K05", sinif=10, unite=U2, kazanim="Gay-Lussac yasası (sabit hacim)",
             degisken=dict(P1=("ilk basınç", "atm"), T1=("ilk mutlak sıcaklık", "K"), P2=("son basınç", "atm"), T2=("son mutlak sıcaklık", "K")),
             coz={"P2": ("\\frac{P_1}{T_1} = \\frac{P_2}{T_2}", "P_2 = \\frac{{{P1} \\cdot {T2}}}{{{T1}}}"), "T2": ("\\frac{P_1}{T_1} = \\frac{P_2}{T_2}", "T_2 = \\frac{{{T1} \\cdot {P2}}}{{{P1}}}"),
                  "P1": ("\\frac{P_1}{T_1} = \\frac{P_2}{T_2}", "P_1 = \\frac{{{P2} \\cdot {T1}}}{{{T2}}}")},
             uret=lambda r: (lambda T1, T2, P1: dict(T1=T1, T2=T2, P1=P1, P2=F(P1 * T2, T1)))(100 * ri(r, 2, 8), 100 * ri(r, 2, 8), ri(r, 1, 12)),
             kontrolcu=lambda v: v["T1"] != v["T2"] and F(v["P2"]).denominator in (1, 2, 4, 5, 10),
             baglam=["Sabit hacimli kapalı bir çelik kaptaki gazın sıcaklığı değiştirildiğinde", "Sabit hacimli bir kaptaki gaz için",
                     "Hacmi değişmeyen bir tüpteki gazın sıcaklığı değiştirildiğinde", "Sabit hacimli bir düdüklü tencere modelindeki gaz için"], sekil_sayisi=2)

ka(K, ad="dalton", kod="KIM-K05", sinif=10, unite=U2, kazanim="Gaz karışımlarında kısmi basınç",
             degisken=dict(Pi=("X gazının kısmi basıncı", "atm"), ni=("X gazının mol sayısı", "mol"), nt=("karışımın toplam mol sayısı", "mol"), Pt=("toplam basınç", "atm")),
             coz={"Pi": ("P_X = \\frac{n_X}{n_{toplam}} \\cdot P_{toplam}", "P_X = \\frac{{{ni}}}{{{nt}}} \\cdot {Pt}"), "Pt": ("P_{toplam} = \\frac{P_X \\cdot n_{toplam}}{n_X}", "P = \\frac{{{Pi} \\cdot {nt}}}{{{ni}}}")},
             uret=lambda r: (lambda ni, nd, Pt: dict(ni=ni, nt=ni + nd, Pt=Pt, Pi=F(ni * Pt, ni + nd)))(ri(r, 1, 6), ri(r, 1, 6), ri(r, 1, 12)),
             baglam=["Bir kapta X ve Y gazlarından oluşan karışım için", "İdeal davranan iki gazın karışımı için", "Kapalı bir kaptaki gaz karışımı için",
                     "Sabit sıcaklıktaki bir gaz karışımı için"])

# ------------------------------------------------------------------ atom (K01)
ka(K, ad="atom_sayilari", kod="KIM-K01", sinif=9, unite=U1, kazanim="Kütle numarası, atom numarası ve nötron sayısı",
             degisken=dict(A=("kütle numarası", ""), Z=("atom numarası (proton sayısı)", ""), N=("nötron sayısı", "")),
             coz={"N": ("N = A - Z", "N = {A} - {Z}"), "A": ("A = Z + N", "A = {Z} + {N}"), "Z": ("Z = A - N", "Z = {A} - {N}")},
             uret=lambda r: (lambda Z, d: dict(Z=Z, N=Z + d, A=2 * Z + d))(ri(r, 3, 40), ri(r, 0, 8)),
             baglam=["Nötr bir atom için", "Bir elementin izotoplarından biri için", "Çekirdeği incelenen bir atom için", "Periyodik sistemdeki bir elementin atomu için"],
             sekil_sayisi=2)

ka(K, ad="izotop", kod="KIM-K01", sinif=9, unite=U1, kazanim="İzotoplar ve ortalama atom kütlesi",
             degisken=dict(Mo=("elementin ortalama atom kütlesi", "akb"), m1=("1. izotopun kütlesi", "akb"), y1=("1. izotopun doğada bulunma yüzdesi (%)", ""),
                           m2=("2. izotopun kütlesi", "akb"), y2=("2. izotopun doğada bulunma yüzdesi (%)", "")),
             coz={"Mo": ("\\bar{M} = \\frac{m_1 \\cdot \\%_1 + m_2 \\cdot \\%_2}{100}", "\\bar{{M}} = \\frac{{{m1} \\cdot {y1} + {m2} \\cdot {y2}}}{{100}}")},
             uret=lambda r: (lambda m1, d, y1: dict(m1=m1, m2=m1 + d, y1=y1, y2=100 - y1, Mo=F(m1 * y1 + (m1 + d) * (100 - y1), 100)))(ri(r, 6, 70), r.choice([1, 2]), r.choice([10, 20, 25, 40, 50, 60, 75, 80, 90])),
             baglam=["İki izotoptan oluşan bir element için", "Doğada iki izotopu bulunan bir element için", "Kütle spektrometresinde incelenen bir element için",
                     "İzotop bolluğu ölçülen bir element için"], sekil_sayisi=1)

# ------------------------------------------------------------------ stokiyometri (K09, K10)
ka(K, ad="amonyak", kod="KIM-K09", sinif=10, unite=U3, kazanim="Tepkimede mol oranları",
             degisken=dict(nN2=("harcanan N₂ miktarı", "mol"), nH2=("harcanan H₂ miktarı", "mol"), nNH3=("oluşan NH₃ miktarı", "mol")),
             coz={"nNH3": ("N_2 + 3H_2 \\rightarrow 2NH_3: \\; n_{NH_3} = 2 \\cdot n_{N_2}", "n_{{NH_3}} = 2 \\cdot {nN2}"),
                  "nH2": ("N_2 + 3H_2 \\rightarrow 2NH_3: \\; n_{H_2} = 3 \\cdot n_{N_2}", "n_{{H_2}} = 3 \\cdot {nN2}"),
                  "nN2": ("N_2 + 3H_2 \\rightarrow 2NH_3: \\; n_{N_2} = \\frac{n_{NH_3}}{2}", "n_{{N_2}} = \\frac{{{nNH3}}}{{2}}")},
             uret=lambda r: (lambda n: dict(nN2=n, nH2=3 * n, nNH3=2 * n))(F(ri(r, 1, 40), 4)),
             baglam=["$N_2(g) + 3H_2(g) \\rightarrow 2NH_3(g)$ tepkimesi tam verimle gerçekleştiğinde", "Amonyak üretimi ($N_2 + 3H_2 \\rightarrow 2NH_3$) tam verimli olduğunda",
                     "$N_2$ ve $H_2$ gazlarından tam verimle $NH_3$ elde edilirken", "Haber yönteminde ($N_2 + 3H_2 \\rightarrow 2NH_3$) tepkime tam verimle gerçekleştiğinde"])

ka(K, ad="su_olusumu", kod="KIM-K09", sinif=9, unite=U3, kazanim="Kütlenin korunumu ve sabit oranlar",
             degisken=dict(mH2=("tepkimeye giren H₂ kütlesi", "g"), mO2=("tepkimeye giren O₂ kütlesi", "g"), mH2O=("oluşan su kütlesi", "g")),
             coz={"mH2O": ("m_{H_2O} = m_{H_2} + m_{O_2}", "m_{{H_2O}} = {mH2} + {mO2}"), "mO2": ("m_{O_2} = m_{H_2O} - m_{H_2}", "m_{{O_2}} = {mH2O} - {mH2}"),
                  "mH2": ("m_{H_2} = m_{H_2O} - m_{O_2}", "m_{{H_2}} = {mH2O} - {mO2}")},
             uret=lambda r: (lambda h: dict(mH2=h, mO2=8 * h, mH2O=9 * h))(secf(r, [F(1, 2), 1, F(3, 2), 2, 3, 4, 5, 6, 8, 10, 12, 16])),
             baglam=["$2H_2(g) + O_2(g) \\rightarrow 2H_2O(s)$ tepkimesi artansız gerçekleştiğinde", "Hidrojen ile oksijen artansız tepkimeye girip su oluşturduğunda",
                     "Kapalı bir kapta $H_2$ ve $O_2$ tamamen tepkimeye girdiğinde", "Su oluşum tepkimesinde maddeler tamamen harcandığında"])

ka(K, ad="metan_yanmasi", kod="KIM-K09", sinif=10, unite=U3, kazanim="Yanma tepkimesinde mol-kütle hesabı",
             degisken=dict(nCH4=("yanan CH₄ miktarı", "mol"), nO2=("harcanan O₂ miktarı", "mol"), mCO2=("oluşan CO₂ kütlesi", "g")),
             coz={"nO2": ("CH_4 + 2O_2 \\rightarrow CO_2 + 2H_2O: \\; n_{O_2} = 2 \\cdot n_{CH_4}", "n_{{O_2}} = 2 \\cdot {nCH4}"),
                  "mCO2": ("CH_4 + 2O_2 \\rightarrow CO_2 + 2H_2O: \\; m_{CO_2} = n_{CH_4} \\cdot 44", "m_{{CO_2}} = {nCH4} \\cdot 44"),
                  "nCH4": ("n_{CH_4} = n_{CO_2} = \\frac{m_{CO_2}}{44}", "n_{{CH_4}} = \\frac{{{mCO2}}}{{44}}")},
             uret=lambda r: (lambda n: dict(nCH4=n, nO2=2 * n, mCO2=44 * n))(F(ri(r, 1, 40), 4)),
             baglam=["$CH_4 + 2O_2 \\rightarrow CO_2 + 2H_2O$ tepkimesi tam verimle gerçekleştiğinde ($C = 12$, $O = 16$)", "Doğal gazın ana bileşeni metan tamamen yandığında ($C = 12$, $O = 16$)",
                     "Bir ocakta metan gazı oksijenle tamamen yandığında ($C = 12$, $O = 16$)", "Metanın tam yanması ($CH_4 + 2O_2 \\rightarrow CO_2 + 2H_2O$) için ($C = 12$, $O = 16$)"])

ka(K, ad="kirec_tasi", kod="KIM-K09", sinif=10, unite=U3, kazanim="Isıyla ayrışma tepkimesinde kütle ve hacim",
             degisken=dict(m1=("ısıtılan CaCO₃ kütlesi", "g"), m2=("oluşan CaO kütlesi", "g"), V=("açığa çıkan CO₂ gazının normal koşullardaki hacmi", "L")),
             coz={"m2": ("CaCO_3 \\rightarrow CaO + CO_2: \\; m_{CaO} = \\frac{m_{CaCO_3}}{100} \\cdot 56", "m_{{CaO}} = \\frac{{{m1}}}{{100}} \\cdot 56"),
                  "V": ("CaCO_3 \\rightarrow CaO + CO_2: \\; V_{CO_2} = \\frac{m_{CaCO_3}}{100} \\cdot 22{,}4", "V = \\frac{{{m1}}}{{100}} \\cdot 22{{,}}4"),
                  "m1": ("m_{CaCO_3} = \\frac{m_{CaO}}{56} \\cdot 100", "m_{{CaCO_3}} = \\frac{{{m2}}}{{56}} \\cdot 100")},
             uret=lambda r: (lambda k: dict(m1=25 * k, m2=14 * k, V=F(28, 5) * k))(ri(r, 1, 40)),
             baglam=["Kireç taşı ($CaCO_3$) ısıtılarak tamamen ayrıştırıldığında ($CaCO_3 = 100$, $CaO = 56$ g/mol)", "Saf $CaCO_3$ ısıtılıp tamamen $CaO$ ve $CO_2$'ye dönüştüğünde ($CaCO_3 = 100$, $CaO = 56$ g/mol)",
                     "Bir kireç fırınında saf $CaCO_3$ tamamen ayrıştığında ($CaCO_3 = 100$, $CaO = 56$ g/mol)", "$CaCO_3 \\rightarrow CaO + CO_2$ tepkimesi tam verimle gerçekleştiğinde ($CaCO_3 = 100$, $CaO = 56$ g/mol)"],
             sekil_sayisi=2)

ka(K, ad="magnezyum_asit", kod="KIM-K09", sinif=10, unite=U3, kazanim="Metal-asit tepkimesinde mol ve gaz hacmi",
             degisken=dict(mMg=("tepkimeye giren Mg kütlesi", "g"), nHCl=("harcanan HCl miktarı", "mol"), V=("oluşan H₂ gazının normal koşullardaki hacmi", "L")),
             coz={"nHCl": ("Mg + 2HCl \\rightarrow MgCl_2 + H_2: \\; n_{HCl} = 2 \\cdot \\frac{m_{Mg}}{24}", "n_{{HCl}} = 2 \\cdot \\frac{{{mMg}}}{{24}}"),
                  "V": ("Mg + 2HCl \\rightarrow MgCl_2 + H_2: \\; V_{H_2} = \\frac{m_{Mg}}{24} \\cdot 22{,}4", "V = \\frac{{{mMg}}}{{24}} \\cdot 22{{,}}4"),
                  "mMg": ("m_{Mg} = \\frac{n_{HCl}}{2} \\cdot 24", "m_{{Mg}} = \\frac{{{nHCl}}}{{2}} \\cdot 24")},
             uret=lambda r: (lambda k: dict(mMg=6 * k, nHCl=F(k, 2), V=F(28, 5) * k))(ri(r, 1, 40)),
             baglam=["Magnezyum şeridi yeterince HCl çözeltisiyle tamamen tepkimeye girdiğinde ($Mg = 24$)", "$Mg + 2HCl \\rightarrow MgCl_2 + H_2$ tepkimesi tam verimle gerçekleştiğinde ($Mg = 24$)",
                     "Bir deney tüpünde magnezyum hidroklorik asitte tamamen çözündüğünde ($Mg = 24$)", "Saf magnezyum yeterli miktarda HCl ile tepkimeye girdiğinde ($Mg = 24$)"],
             sekil_sayisi=2)

ka(K, ad="tepkime_verimi", kod="KIM-K10", sinif=10, unite=U3, kazanim="Tepkime verimi",
             degisken=dict(y=("tepkimenin verimi (%)", ""), mg=("gerçekte elde edilen ürün kütlesi", "g"), mk=("kuramsal olarak beklenen ürün kütlesi", "g")),
             coz={"y": ("\\text{verim} = \\frac{m_{gerçek}}{m_{kuramsal}} \\cdot 100", "\\text{{verim}} = \\frac{{{mg}}}{{{mk}}} \\cdot 100"),
                  "mg": ("m_{gerçek} = \\frac{\\text{verim} \\cdot m_{kuramsal}}{100}", "m = \\frac{{{y} \\cdot {mk}}}{{100}}"),
                  "mk": ("m_{kuramsal} = \\frac{m_{gerçek} \\cdot 100}{\\text{verim}}", "m = \\frac{{{mg} \\cdot 100}}{{{y}}}")},
             uret=lambda r: (lambda y, mk: dict(y=y, mk=mk, mg=F(y * mk, 100)))(r.choice([40, 50, 60, 70, 75, 80, 85, 90, 95]), 20 * ri(r, 1, 30)),
             baglam=["Bir sentez tepkimesinde ürün tartıldığında", "Laboratuvarda yapılan bir çöktürme deneyinde", "Bir endüstriyel üretim aşamasında",
                     "Bir öğrencinin yaptığı sentez deneyinde"], sekil_sayisi=2)

# ------------------------------------------------------------------ enerji (K12), hız (K13), denge (K14)
ka(K, ad="yanma_isisi", kod="KIM-K12", sinif=11, unite=U4, kazanim="Tepkime ısısı ve mol ilişkisi",
             degisken=dict(Q=("açığa çıkan ısı", "kJ"), n=("yanan madde miktarı", "mol"), dH=("molar yanma ısısının büyüklüğü", "kJ/mol")),
             coz={"Q": ("Q = n \\cdot |\\Delta H|", "Q = {n} \\cdot {dH}"), "n": ("n = \\frac{Q}{|\\Delta H|}", "n = \\frac{{{Q}}}{{{dH}}}"), "dH": ("|\\Delta H| = \\frac{Q}{n}", "|\\Delta H| = \\frac{{{Q}}}{{{n}}}")},
             uret=lambda r: (lambda n, dH: dict(n=n, dH=dH, Q=n * dH))(secf(r, KESIR), 10 * ri(r, 10, 300)),
             baglam=["Bir yakıtın tam yanması sırasında", "Kalorimetre kabında yakılan bir madde için", "Ekzotermik bir yanma tepkimesinde", "Sabit basınçta gerçekleşen bir yanma tepkimesinde"],
             sekil_sayisi=2)

ka(K, ad="yanma_kutle", kod="KIM-K12", sinif=11, unite=U4, kazanim="Kütleden tepkime ısısı hesabı",
             degisken=dict(Q=("açığa çıkan ısı", "kJ"), m=("yanan madde kütlesi", "g"), Ma=("maddenin mol kütlesi", "g/mol"), dH=("molar yanma ısısının büyüklüğü", "kJ/mol")),
             coz={"Q": ("Q = \\frac{m}{M_A} \\cdot |\\Delta H|", "Q = \\frac{{{m}}}{{{Ma}}} \\cdot {dH}"), "m": ("m = \\frac{Q}{|\\Delta H|} \\cdot M_A", "m = \\frac{{{Q}}}{{{dH}}} \\cdot {Ma}")},
             uret=lambda r: (lambda Ma, n, dH: dict(Ma=Ma, m=Ma * n, dH=dH, Q=n * dH))(r.choice([16, 28, 30, 32, 44, 46, 58, 180]), secf(r, KESIR), 10 * ri(r, 20, 300)),
             baglam=["Bir yakıt tamamen yandığında", "Kalorimetrede bir madde tamamen yakıldığında", "Bir ocakta yakıt tam yanma yaptığında", "Bir laboratuvar brülöründe yakıt tamamen yandığında"])

ka(K, ad="tepkime_hizi", kod="KIM-K13", sinif=11, unite=U4, kazanim="Ortalama tepkime hızı",
             degisken=dict(r=("ortalama tepkime hızı", "mol/L·s"), dc=("derişimdeki değişim", "mol/L"), dt=("geçen süre", "s")),
             coz={"r": ("r = \\frac{\\Delta [X]}{\\Delta t}", "r = \\frac{{{dc}}}{{{dt}}}"), "dc": ("\\Delta [X] = r \\cdot \\Delta t", "\\Delta [X] = {r} \\cdot {dt}"), "dt": ("\\Delta t = \\frac{\\Delta [X]}{r}", "\\Delta t = \\frac{{{dc}}}{{{r}}}")},
             uret=lambda r: (lambda rr, dt: dict(r=rr, dt=dt, dc=rr * dt))(secf(r, [F(1, 100), F(1, 50), F(1, 20), F(1, 10), F(1, 5), F(1, 4), F(1, 2)]), 10 * ri(r, 1, 12)),
             baglam=["Bir tepkimede girenin derişimi azalırken", "Sabit sıcaklıkta gerçekleşen bir tepkime için", "Kapalı bir kapta ilerleyen bir tepkime için",
                     "Bir ürünün derişimi zamanla artarken"], sekil_sayisi=2)

ka(K, ad="hiz_denklemi", kod="KIM-K13", sinif=11, unite=U4, kazanim="Hız denklemi ve hız sabiti",
             degisken=dict(r=("tepkime hızı", "mol/L·s"), k=("hız sabiti", "L/mol·s"), A=("A'nın derişimi", "mol/L")),
             coz={"r": ("r = k \\cdot [A]^{2}", "r = {k} \\cdot {A}^{{2}}"), "k": ("k = \\frac{r}{[A]^{2}}", "k = \\frac{{{r}}}{{{A}^{{2}}}}"), "A": ("[A] = \\sqrt{\\frac{r}{k}}", "[A] = \\sqrt{{\\frac{{{r}}}{{{k}}}}}")},
             uret=lambda r: (lambda k, A: dict(k=k, A=A, r=k * A * A))(secf(r, [F(1, 2), 1, 2, 3, 4, 5, 10]), secf(r, [F(1, 10), F(1, 5), F(1, 2), 1, 2, 3])),
             baglam=["Hız denklemi $r = k[A]^2$ olan bir tepkime için", "$2A \\rightarrow B$ tepkimesinin hız denklemi $r = k[A]^2$ olduğunda",
                     "İkinci dereceden ($r = k[A]^2$) bir tepkime için", "Sabit sıcaklıkta hız denklemi $r = k[A]^2$ olan tepkime için"], sekil_sayisi=2)

ka(K, ad="denge_sabiti", kod="KIM-K14", sinif=11, unite=U4, kazanim="Derişime bağlı denge sabiti",
             degisken=dict(Kc=("denge sabiti", ""), A=("dengedeki A derişimi", "mol/L"), B=("dengedeki B derişimi", "mol/L"), C=("dengedeki C derişimi", "mol/L")),
             coz={"Kc": ("K_c = \\frac{[C]}{[A][B]}", "K_c = \\frac{{{C}}}{{{A} \\cdot {B}}}"), "C": ("[C] = K_c \\cdot [A] \\cdot [B]", "[C] = {Kc} \\cdot {A} \\cdot {B}")},
             uret=lambda r: (lambda A, B, Kc: dict(A=A, B=B, Kc=Kc, C=Kc * A * B))(secf(r, [F(1, 10), F(1, 5), F(1, 2), 1, 2]), secf(r, [F(1, 10), F(1, 5), F(1, 2), 1, 2, 4]), r.choice([1, 2, 4, 5, 10, 20, 25, 50])),
             baglam=["$A(g) + B(g) \\rightleftharpoons C(g)$ tepkimesi sabit sıcaklıkta dengeye ulaştığında", "Kapalı bir kapta $A(g) + B(g) \\rightleftharpoons C(g)$ dengesi için",
                     "Sabit sıcaklıkta kurulan $A(g) + B(g) \\rightleftharpoons C(g)$ dengesinde", "$A(g) + B(g) \\rightleftharpoons C(g)$ sistemi dengedeyken"], sekil_sayisi=2)

ka(K, ad="denge_kare", kod="KIM-K14", sinif=11, unite=U4, kazanim="Katsayılı tepkimede denge sabiti",
             degisken=dict(Kc=("denge sabiti", ""), X=("dengedeki X derişimi", "mol/L"), Y=("dengedeki Y derişimi", "mol/L")),
             coz={"Kc": ("K_c = \\frac{[Y]}{[X]^{2}}", "K_c = \\frac{{{Y}}}{{{X}^{{2}}}}"), "Y": ("[Y] = K_c \\cdot [X]^{2}", "[Y] = {Kc} \\cdot {X}^{{2}}")},
             uret=lambda r: (lambda X, Kc: dict(X=X, Kc=Kc, Y=Kc * X * X))(secf(r, [F(1, 10), F(1, 5), F(1, 2), 1, 2, 3]), r.choice([1, 2, 4, 5, 10, 20, 25, 50, 100])),
             baglam=["$2X(g) \\rightleftharpoons Y(g)$ tepkimesi sabit sıcaklıkta dengeye ulaştığında", "Kapalı bir kapta $2X(g) \\rightleftharpoons Y(g)$ dengesi için",
                     "Sabit sıcaklıkta kurulan $2X(g) \\rightleftharpoons Y(g)$ dengesinde", "$2X(g) \\rightleftharpoons Y(g)$ sistemi dengedeyken"])

# ------------------------------------------------------------------ asit-baz (K16), elektrokimya (K17)
ka(K, ad="titrasyon", kod="KIM-K16", sinif=11, unite=U4, kazanim="Kuvvetli asit-kuvvetli baz titrasyonu",
             degisken=dict(Ma=("HCl çözeltisinin derişimi", "M"), Va=("HCl çözeltisinin hacmi", "mL"), Mb=("NaOH çözeltisinin derişimi", "M"), Vb=("harcanan NaOH çözeltisinin hacmi", "mL")),
             coz={"Ma": ("M_a V_a = M_b V_b", "M_a = \\frac{{{Mb} \\cdot {Vb}}}{{{Va}}}"), "Vb": ("M_a V_a = M_b V_b", "V_b = \\frac{{{Ma} \\cdot {Va}}}{{{Mb}}}"),
                  "Mb": ("M_a V_a = M_b V_b", "M_b = \\frac{{{Ma} \\cdot {Va}}}{{{Vb}}}")},
             uret=lambda r: (lambda Ma, Va, Mb: dict(Ma=Ma, Va=Va, Mb=Mb, Vb=F(Ma * Va) / Mb))(secf(r, [F(1, 10), F(1, 5), F(1, 4), F(1, 2), 1, 2]), 10 * ri(r, 1, 10), secf(r, [F(1, 10), F(1, 5), F(1, 4), F(1, 2), 1, 2])),
             baglam=["HCl çözeltisi NaOH çözeltisiyle tam nötrleşinceye kadar titre edildiğinde", "Bir asit-baz titrasyonunda dönüm noktasına ulaşıldığında (HCl ve NaOH)",
                     "Fenolftalein kullanılarak HCl çözeltisi NaOH ile titre edildiğinde", "HCl ile NaOH çözeltileri tam nötrleşme sağlanacak biçimde karıştırıldığında"],
             sekil_sayisi=2)

ka(K, ad="elektroliz_yuk", kod="KIM-K17", sinif=12, unite=U4, kazanim="Elektrolizde yük ve elektron miktarı",
             degisken=dict(ne=("devreden geçen elektron miktarı", "mol"), I=("akım", "A"), t=("süre", "s")),
             coz={"ne": ("n_{e^-} = \\frac{I \\cdot t}{96500}", "n_{{e^-}} = \\frac{{{I} \\cdot {t}}}{{96500}}"), "t": ("t = \\frac{n_{e^-} \\cdot 96500}{I}", "t = \\frac{{{ne} \\cdot 96500}}{{{I}}}")},
             uret=lambda r: (lambda ne, I: dict(ne=ne, I=I, t=ne * 96500 / I))(F(ri(r, 1, 20), 4), r.choice([1, 2, 4, 5, 10, 20, 25])),
             kontrolcu=lambda v: F(v["t"]).denominator == 1,
             baglam=["Bir elektroliz düzeneğinden sabit akım geçirildiğinde (1 mol elektron 96500 C)", "Bir kaplama banyosundan sabit akım geçirilirken (1 mol elektron 96500 C)",
                     "Sabit akımla çalışan bir elektroliz hücresinde (1 mol elektron 96500 C)", "Sulu çözeltinin elektrolizinde sabit akım uygulandığında (1 mol elektron 96500 C)"],
             sekil_sayisi=2)

ka(K, ad="bakir_kaplama", kod="KIM-K17", sinif=12, unite=U4, kazanim="Elektrolizde biriken madde kütlesi",
             degisken=dict(m=("katotta biriken bakır kütlesi", "g"), ne=("devreden geçen elektron miktarı", "mol")),
             coz={"m": ("Cu^{2+} + 2e^- \\rightarrow Cu: \\; m_{Cu} = \\frac{n_{e^-}}{2} \\cdot 64", "m = \\frac{{{ne}}}{{2}} \\cdot 64"),
                  "ne": ("Cu^{2+} + 2e^- \\rightarrow Cu: \\; n_{e^-} = 2 \\cdot \\frac{m_{Cu}}{64}", "n_{{e^-}} = 2 \\cdot \\frac{{{m}}}{{64}}")},
             uret=lambda r: (lambda k: dict(ne=F(k, 4), m=8 * k))(ri(r, 1, 60)),
             baglam=["$CuSO_4$ çözeltisinin elektrolizinde katotta bakır biriktiğinde ($Cu = 64$)", "Bakır kaplama yapılan bir elektroliz hücresinde ($Cu = 64$)",
                     "Bakır(II) iyonları katotta indirgendiğinde ($Cu = 64$)", "Bir metal levha bakırla kaplanırken ($Cu = 64$)"])


# ------------------------------------------------------------------ özel aileler
def _dizilim(Z):
    sira = [("1s", 2), ("2s", 2), ("2p", 6), ("3s", 2), ("3p", 6), ("4s", 2), ("3d", 10), ("4p", 6)]
    kalan, out = Z, []
    for orb, kap in sira:
        if kalan <= 0:
            break
        e = min(kap, kalan)
        out.append((orb, e))
        kalan -= e
    return out


def _bilgi(Z):
    d = _dizilim(Z)
    per = max(int(o[0]) for o, _ in d)
    dis = [(o, e) for o, e in d if int(o[0]) == per]
    s = sum(e for o, e in dis if o.endswith("s"))
    p = sum(e for o, e in dis if o.endswith("p"))
    grup = 8 if Z == 2 else (s if p == 0 else 2 + p)
    return d, per, grup, s + p


def _diz_tex(d):
    return " ".join(f"{o}^{{{e}}}" for o, e in d)


ELEMENTLER = list(range(1, 21)) + list(range(31, 37))
ATOM_BAG = ["Atom numarası {Z} olan X elementi için", "Nötr hâldeki X atomunun proton sayısı {Z} ise", "Periyodik sistemde atom numarası {Z} olan element için",
            "Çekirdeğinde {Z} proton bulunan nötr bir atom için"]


@K.aile(kod="KIM-K02", sinif=9, unite=U1, kazanim="Elektron dizilimi ve periyodik sistemde yer", formlar=5)
def elektron_dizilimi(r, f):
    Z = r.choice(ELEMENTLER)
    d, per, grup, deg = _bilgi(Z)
    bas = r.choice(ATOM_BAG).format(Z=Z)
    if f == 0:
        return Soru(f"{bas} elementin periyodik sistemdeki periyot numarası kaçtır?", per, [p for p in (1, 2, 3, 4, 5) if p != per], [f"Elektron dizilimi: ${_diz_tex(d)}$.", f"En yüksek temel enerji düzeyi ${per}$ olduğundan element ${per}$. periyottadır."], f"${per}$")
    if f == 1:
        dogru = f"{grup}A"
        return Soru(f"{bas} elementin periyodik sistemdeki grubu aşağıdakilerden hangisidir?", dogru,
                    cozum=[f"Elektron dizilimi: ${_diz_tex(d)}$.", f"Son katmanda ${deg}$ değerlik elektronu bulunur" + (" (helyum 8A grubundadır)." if Z == 2 else "; element " + dogru + " grubundadır.")],
                    sonuc=dogru, secenekler=[dogru] + [f"{g}A" for g in r.sample([x for x in range(1, 9) if x != grup], 4)], sirali=False, bicim=lambda x: x)
    if f == 2:
        return Soru(f"{bas} atomun değerlik elektron sayısı kaçtır?", deg, [x for x in (1, 2, 3, 4, 5, 6, 7, 8) if x != deg][:4] if deg > 4 else [deg + 1, deg + 2, deg + 3, deg + 4],
                    [f"Elektron dizilimi: ${_diz_tex(d)}$.", f"Son katmandaki ($n = {per}$) elektronlar: ${deg}$."], f"${deg}$")
    if f == 3:
        son = d[-1][0]
        diger = [x for x in ["1s", "2s", "2p", "3s", "3p", "4s", "3d", "4p", "4d"] if x != son]
        return Soru(f"{bas} elektron diziliminde elektron bulunan en son orbital türü aşağıdakilerden hangisidir?", son,
                    cozum=[f"Elektronlar enerji sırasına göre yerleşir: ${_diz_tex(d)}$.", f"Son elektron ${son}$ orbitaline yerleşir."], sonuc=f"${son}$",
                    secenekler=[son] + r.sample(diger, 4), sirali=False, bicim=lambda x: m(x))
    dogru = _diz_tex(d)
    yanlis = set()
    for _ in range(40):
        z2 = Z + r.choice([-2, -1, 1, 2])
        if 1 <= z2 <= 36 and z2 not in range(21, 31) and z2 != Z:
            yanlis.add(_diz_tex(_dizilim(z2)))
        if len(yanlis) >= 4:
            break
    if len(yanlis) < 4:
        raise Tekrar()
    return Soru(f"{bas} temel hâldeki elektron dizilimi aşağıdakilerden hangisidir?", dogru, cozum=[f"Toplam ${Z}$ elektron enerji sırasına göre yerleştirilir: ${dogru}$."],
                sonuc=f"${dogru}$", secenekler=[dogru] + sorted(yanlis)[:4], sirali=False, bicim=lambda x: m(x))


@K.aile(kod="KIM-K01", sinif=9, unite=U1, kazanim="İyonlarda proton, elektron ve nötron sayıları", formlar=3)
def iyon_sayilari(r, f):
    Z = r.randint(3, 36)
    q = r.choice([-3, -2, -1, 1, 2, 3])
    A = 2 * Z + r.randint(0, 8)
    ust = f"{abs(q) if abs(q) > 1 else ''}{'+' if q > 0 else '-'}"
    tur = f"$^{{{A}}}_{{{Z}}}X^{{{ust}}}$"
    bag = r.choice(["iyonu için", "iyonunda", "taneciği için", "iyonu incelendiğinde"])
    e = Z - q
    if f == 0:
        return Soru(f"{tur} {bag} elektron sayısı kaçtır?", e, [Z, Z + q, A - Z, e + 2 if e + 2 != Z else e + 3],
                    [f"Nötr atomda elektron sayısı proton sayısına ($Z = {Z}$) eşittir.", f"Yük ${q:+d}$ olduğundan elektron sayısı ${Z} - ({q}) = {e}$ olur."], f"${e}$")
    if f == 1:
        N = A - Z
        return Soru(f"{tur} {bag} nötron sayısı kaçtır?", N, [A, Z, e, A + Z], [f"Nötron sayısı $N = A - Z = {A} - {Z} = {N}$.", "İyon yükü nötron sayısını değiştirmez."], f"${N}$")
    return Soru(f"{tur} {bag} proton ve elektron sayılarının toplamı kaçtır?", Z + e, [2 * Z, A, A + e, Z + e + 2],
                [f"Proton sayısı ${Z}$, elektron sayısı ${Z} - ({q}) = {e}$.", f"Toplam: ${Z} + {e} = {Z + e}$."], f"${Z + e}$")


BILESIKLER = [("H_2O", {"H": 2, "O": 1}), ("CO_2", {"C": 1, "O": 2}), ("NH_3", {"N": 1, "H": 3}), ("CH_4", {"C": 1, "H": 4}), ("C_2H_6", {"C": 2, "H": 6}),
              ("C_3H_8", {"C": 3, "H": 8}), ("C_2H_5OH", {"C": 2, "H": 6, "O": 1}), ("C_6H_{12}O_6", {"C": 6, "H": 12, "O": 6}), ("CH_3COOH", {"C": 2, "H": 4, "O": 2}),
              ("HNO_3", {"H": 1, "N": 1, "O": 3}), ("CaCO_3", {"Ca": 1, "C": 1, "O": 3}), ("MgO", {"Mg": 1, "O": 1}), ("Ca(OH)_2", {"Ca": 1, "O": 2, "H": 2}),
              ("Mg(NO_3)_2", {"Mg": 1, "N": 2, "O": 6}), ("N_2O_4", {"N": 2, "O": 4}), ("C_4H_{10}", {"C": 4, "H": 10}), ("C_3H_6O", {"C": 3, "H": 6, "O": 1}),
              ("CaO", {"Ca": 1, "O": 1}), ("NO_2", {"N": 1, "O": 2}), ("C_2H_4", {"C": 2, "H": 4}), ("SO_3", {"S": 1, "O": 3}), ("H_2SO_4", {"H": 2, "S": 1, "O": 4})]
AK = {"H": 1, "C": 12, "N": 14, "O": 16, "Mg": 24, "S": 32, "Ca": 40}


@K.aile(kod="KIM-K08", sinif=10, unite=U3, kazanim="Bileşiklerin mol kütlesi ve kütlece bileşimi", formlar=3)
def bilesik_mol_kutlesi(r, f):
    ad, bil = r.choice(BILESIKLER)
    Ma = sum(AK[e] * n for e, n in bil.items())
    ver = ", ".join(f"{e} = {AK[e]}" for e in bil)
    if f == 0:
        return Soru(f"${ad}$ bileşiğinin mol kütlesi kaç g/mol'dür? (Atom kütleleri: {ver})", Ma, [Ma + 2, Ma - 2 if Ma > 2 else Ma + 4, Ma + 16, sum(AK[e] for e in bil)],
                    ["Mol kütlesi, formüldeki atomların kütleleri toplamıdır.", " + ".join(f"{n} \\cdot {AK[e]}" if n > 1 else str(AK[e]) for e, n in bil.items()).join(["$", f" = {Ma}$."])],
                    f"${Ma}$ g/mol", bicim=lambda t: m(fs(t)) + " g/mol", pozitif=True)
    if f == 1:
        n = secf(r, [F(1, 4), F(1, 2), 2, 3, 4, 5, F(3, 2)])
        return Soru(f"${fs(n)}$ mol ${ad}$ kaç gramdır? (Atom kütleleri: {ver})", Ma * n, [Ma, Ma * n * 2, F(Ma, 1) / n if n != 1 else Ma + 1, Ma * n + Ma],
                    [f"Mol kütlesi: $M_A = {Ma}$ g/mol.", f"$m = n \\cdot M_A = {fs(n)} \\cdot {Ma} = {fs(Ma * n)}$ g."], f"${fs(Ma * n)}$ g", bicim=lambda t: m(fs(t)) + " g", pozitif=True)
    el = r.choice(list(bil))
    kutle = AK[el] * bil[el]
    y = F(kutle * 100, Ma)
    if y.denominator > 20:
        raise Tekrar()
    return Soru(f"${ad}$ bileşiğinde kütlece {el} yüzdesi kaçtır? (Atom kütleleri: {ver})", y, [F(bil[el] * 100, sum(bil.values())), y + 5, F(AK[el] * 100, Ma), 100 - y],
                [f"Mol kütlesi: $M_A = {Ma}$ g/mol; içindeki {el} kütlesi ${kutle}$ g.", f"$\\frac{{{kutle}}}{{{Ma}}} \\cdot 100 = {fs(y)}$."], f"${fs(y)}$", pozitif=True, ince_adim=True)


PH_BAG = ["Bir sulu çözeltide", "25 °C'deki bir çözeltide", "Bir meyve suyu örneğinde", "Laboratuvardaki bir çözeltide", "Bir temizlik ürünü çözeltisinde", "Bir göl suyu örneğinde"]


@K.aile(kod="KIM-K15", sinif=11, unite=U4, kazanim="pH ve pOH", formlar=6)
def ph_hesap(r, f):
    bag = r.choice(PH_BAG)
    n = r.randint(1, 13)
    if f == 0:
        return Soru(f"{bag} (25 °C) $[H^+] = 10^{{-{n}}}$ M olduğuna göre pH kaçtır?", n, [14 - n if 14 - n != n else n + 2, -n, n + 1, n - 1 if n > 1 else n + 3],
                    ["$pH = -\\log[H^+]$.", f"$pH = -\\log 10^{{-{n}}} = {n}$."], f"${n}$")
    if f == 1:
        return Soru(f"{bag} (25 °C) $[OH^-] = 10^{{-{n}}}$ M olduğuna göre pH kaçtır?", 14 - n, [n, 14 + n, 14 - n + 1, 14 - n - 1 if 14 - n > 1 else 14 - n + 2],
                    [f"$pOH = -\\log[OH^-] = {n}$.", f"25 °C'de $pH + pOH = 14$: $pH = 14 - {n} = {14 - n}$."], f"${14 - n}$")
    if f == 2:
        return Soru(f"{bag} (25 °C) pH değeri ${n}$ olduğuna göre pOH kaçtır?", 14 - n, [n, 14 + n, 7, 14 - n + 1], [f"25 °C'de $pH + pOH = 14$.", f"$pOH = 14 - {n} = {14 - n}$."], f"${14 - n}$")
    if f == 3:
        k = r.randint(1, 5)
        return Soru(f"{bag} (25 °C) $10^{{-{k}}}$ M HCl çözeltisinin pH değeri kaçtır? (HCl suda tamamen iyonlaşır.)", k, [14 - k, k + 1, 7, -k],
                    [f"HCl kuvvetli asittir: $[H^+] = 10^{{-{k}}}$ M.", f"$pH = {k}$."], f"${k}$")
    if f == 4:
        k = r.randint(1, 5)
        return Soru(f"{bag} (25 °C) $10^{{-{k}}}$ M NaOH çözeltisinin pH değeri kaçtır? (NaOH suda tamamen iyonlaşır.)", 14 - k, [k, 14 - k + 1, 7, 14 + k],
                    [f"NaOH kuvvetli bazdır: $[OH^-] = 10^{{-{k}}}$ M, $pOH = {k}$.", f"$pH = 14 - {k} = {14 - k}$."], f"${14 - k}$")
    dogru = f"10^{{-{n}}}"
    return Soru(f"{bag} (25 °C) pH değeri ${n}$ ise $[H^+]$ kaç M'dir?", dogru, cozum=[f"$[H^+] = 10^{{-pH}} = 10^{{-{n}}}$ M."], sonuc=f"${dogru}$ M",
                secenekler=[dogru] + [f"10^{{-{x}}}" for x in r.sample([x for x in range(1, 15) if x != n], 3)] + [f"10^{{{n}}}"], sirali=False, bicim=lambda x: m(x) + " M")


# ------------------------------------------------------------------ grafik aileleri (görsel)
@K.aile(kod="KIM-K13", sinif=11, unite=U4, kazanim="Derişim-zaman grafiğinden tepkime hızı", formlar=3, sekil=(0, 1, 2))
def hiz_grafigi(r, f):
    c0 = r.choice([F(4, 5), 1, F(6, 5), F(8, 5), 2, F(12, 5), 3, 4])
    c1 = c0 * secf(r, [F(1, 4), F(1, 2), F(3, 4), F(1, 5), F(2, 5)])
    T = 10 * r.randint(1, 8)
    if f == 1:
        sek = ("fonksiyon", dict(egriler=[([0, T], [0, float(c0 - c1)], "-")], xlim=(0, T * 1.2), ylim=(0, float(c0) * 1.3), xtik=[0, T], ytik=[0, float(c0 - c1)], xlabel="t (s)", ylabel="[ürün] (mol/L)"))
        v = (c0 - c1) / T
        return Soru("Şekilde bir tepkimede ürün derişiminin zamanla değişimi verilmiştir. Ürünün ortalama oluşma hızı kaç mol/L·s'dir?", v, [c0 - c1, v * 2, v / 2, F(T, 1) / (c0 - c1) if c0 != c1 else v + 1],
                    [f"Grafikten $\\Delta [\\text{{ürün}}] = {fs(c0 - c1)}$ mol/L, $\\Delta t = {T}$ s.", f"$r = \\frac{{{fs(c0 - c1)}}}{{{T}}} = {fs(v)}$ mol/L·s."], f"${fs(v)}$ mol/L·s",
                    bicim=lambda t: m(fs(t)), pozitif=True, ince_adim=True, sekil=sek, verilenler=f"0 s'de 0, {T} s'de {fs(c0 - c1).replace('{,}', ',')} mol/L.")
    sek = ("fonksiyon", dict(egriler=[([0, T], [float(c0), float(c1)], "-")], xlim=(0, T * 1.2), ylim=(0, float(c0) * 1.3), xtik=[0, T], ytik=[float(c1), float(c0)], xlabel="t (s)", ylabel="[A] (mol/L)"))
    ver = f"0 s'de {fs(c0).replace('{,}', ',')} mol/L, {T} s'de {fs(c1).replace('{,}', ',')} mol/L."
    if f == 0:
        v = (c0 - c1) / T
        return Soru("Şekilde bir tepkimede A maddesinin derişiminin zamanla değişimi verilmiştir. A'nın ortalama harcanma hızı kaç mol/L·s'dir?", v, [c0 / T, c1 / T if c1 / T != v else v * 3, v * 2, c0 - c1],
                    [f"Grafikten $\\Delta [A] = {fs(c0)} - {fs(c1)} = {fs(c0 - c1)}$ mol/L.", f"$r = \\frac{{{fs(c0 - c1)}}}{{{T}}} = {fs(v)}$ mol/L·s."], f"${fs(v)}$ mol/L·s",
                    bicim=lambda t: m(fs(t)), pozitif=True, ince_adim=True, sekil=sek, verilenler=ver)
    return Soru(f"Şekilde bir tepkimede A maddesinin derişiminin zamanla değişimi verilmiştir. İlk {T} saniyede A'nın derişimi kaç mol/L azalmıştır?", c0 - c1, [c0, c1, c0 + c1, (c0 - c1) / 2],
                [f"Grafikten başlangıç derişimi ${fs(c0)}$, {T}. saniyedeki derişim ${fs(c1)}$ mol/L.", f"Azalma: ${fs(c0)} - {fs(c1)} = {fs(c0 - c1)}$ mol/L."], f"${fs(c0 - c1)}$ mol/L",
                bicim=lambda t: m(fs(t)), pozitif=True, ince_adim=True, sekil=sek, verilenler=ver)


@K.aile(kod="KIM-K12", sinif=11, unite=U4, kazanim="Potansiyel enerji diyagramı", formlar=3, sekil=(0, 1, 2))
def enerji_diyagrami(r, f):
    R = 10 * r.randint(2, 20)
    P = 10 * r.randint(1, 30)
    if abs(P - R) < 30:          # eksen etiketleri üst üste binmesin
        raise Tekrar()
    T = max(R, P) + 10 * r.randint(2, 15)
    sek = ("fonksiyon", dict(egriler=[([0, 1, 2, 3, 4], [R, R, T, P, P], "-")], xlim=(0, 4.2), ylim=(0, T * 1.2), xtik=[], ytik=sorted({R, P, T}), xlabel="tepkime koordinatı", ylabel="potansiyel enerji (kJ)"))
    ver = f"Girenler {R} kJ, ürünler {P} kJ, eşik (aktifleşmiş kompleks) {T} kJ."
    if f == 0:
        v = P - R
        return Soru("Şekilde bir tepkimenin potansiyel enerji diyagramı verilmiştir. Tepkimenin entalpi değişimi ($\\Delta H$) kaç kJ'dir?", v, [R - P, T - R, T - P, P + R],
                    ["$\\Delta H = H_{ürünler} - H_{girenler}$.", f"$\\Delta H = {P} - {R} = {v}$ kJ" + (" (ekzotermik)." if v < 0 else " (endotermik).")], f"${v}$ kJ",
                    bicim=lambda t: m(fs(t)) + " kJ", sekil=sek, verilenler=ver)
    if f == 1:
        v = T - R
        return Soru("Şekilde bir tepkimenin potansiyel enerji diyagramı verilmiştir. İleri tepkimenin aktifleşme enerjisi kaç kJ'dir?", v, [T - P, T, abs(P - R), T + R],
                    ["İleri aktifleşme enerjisi, girenlerden eşik enerjisine kadar olan farktır.", f"$E_a = {T} - {R} = {v}$ kJ."], f"${v}$ kJ",
                    bicim=lambda t: m(fs(t)) + " kJ", pozitif=True, sekil=sek, verilenler=ver)
    v = T - P
    return Soru("Şekilde bir tepkimenin potansiyel enerji diyagramı verilmiştir. Geri tepkimenin aktifleşme enerjisi kaç kJ'dir?", v, [T - R, T, abs(P - R), T + P],
                ["Geri aktifleşme enerjisi, ürünlerden eşik enerjisine kadar olan farktır.", f"$E_{{a,geri}} = {T} - {P} = {v}$ kJ."], f"${v}$ kJ",
                bicim=lambda t: m(fs(t)) + " kJ", pozitif=True, sekil=sek, verilenler=ver)


@K.aile(kod="KIM-K07", sinif=10, unite=U2, kazanim="Çözünürlük-sıcaklık grafiği", formlar=2, sekil=(0, 1))
def cozunurluk_grafigi(r, f):
    a = 5 * r.randint(1, 8)
    b = r.choice([F(1, 5), F(2, 5), F(1, 2), F(3, 5), F(4, 5), 1])
    s = lambda t: a + b * t
    t1, t2 = sorted(r.sample([10, 20, 30, 40, 50, 60, 70, 80], 2))
    if s(t1).denominator != 1 or s(t2).denominator != 1:
        raise Tekrar()
    sek = ("fonksiyon", dict(egriler=[([0, 100], [a, float(s(100))], "-")], xlim=(0, 100), ylim=(0, float(s(100)) * 1.15), xtik=[0, t1, t2, 100], ytik=[int(s(t1)), int(s(t2))],
                              xlabel="sıcaklık (°C)", ylabel="çözünürlük (g/100 g su)"))
    ver = f"{t1} °C'de {s(t1)} g, {t2} °C'de {s(t2)} g / 100 g su."
    if f == 0:
        msu = 50 * r.randint(1, 6)
        v = s(t2) * msu / 100
        return Soru(f"Şekilde bir tuzun sudaki çözünürlüğünün sıcaklıkla değişimi verilmiştir. {t2} °C'de {msu} g suda en fazla kaç g tuz çözünebilir?", v, [s(t2), s(t1) * msu / 100, v * 2, v + 10],
                    [f"Grafikten {t2} °C'de çözünürlük ${int(s(t2))}$ g/100 g su.", f"${int(s(t2))} \\cdot \\frac{{{msu}}}{{100}} = {fs(v)}$ g."], f"${fs(v)}$ g",
                    bicim=lambda t: m(fs(t)) + " g", pozitif=True, ince_adim=True, sekil=sek, verilenler=ver)
    msu = 100 * r.randint(1, 4)
    v = (s(t2) - s(t1)) * msu / 100
    return Soru(f"Şekilde bir tuzun sudaki çözünürlüğünün sıcaklıkla değişimi verilmiştir. {t2} °C'de {msu} g su ile hazırlanan doygun çözelti {t1} °C'ye soğutulursa kaç g tuz çöker?",
                v, [s(t2) - s(t1), s(t2) * msu / 100, s(t1) * msu / 100, v * 2],
                [f"Grafikten çözünürlükler: {t2} °C'de ${int(s(t2))}$ g, {t1} °C'de ${int(s(t1))}$ g (100 g suda).", f"Çöken: $({int(s(t2))} - {int(s(t1))}) \\cdot \\frac{{{msu}}}{{100}} = {fs(v)}$ g."],
                f"${fs(v)}$ g", bicim=lambda t: m(fs(t)) + " g", pozitif=True, sekil=sek, verilenler=ver)


# ------------------------------------------------------------------ ek aileler
ka(K, ad="molalite", kod="KIM-K06", sinif=10, unite=U2, kazanim="Molal derişim",
             degisken=dict(mo=("çözeltinin molalitesi", "molal"), n=("çözünen madde miktarı", "mol"), kg=("çözücü (su) kütlesi", "kg")),
             coz={"mo": ("m = \\frac{n_{çözünen}}{m_{çözücü} (kg)}", "m = \\frac{{{n}}}{{{kg}}}"), "n": ("n = m \\cdot m_{çözücü}", "n = {mo} \\cdot {kg}"),
                  "kg": ("m_{çözücü} = \\frac{n}{m}", "m_{{çözücü}} = \\frac{{{n}}}{{{mo}}}")},
             uret=lambda r: (lambda mo, kg: dict(mo=mo, kg=kg, n=mo * kg))(secf(r, KESIR), secf(r, [F(1, 10), F(1, 5), F(1, 4), F(1, 2), 1, 2])),
             baglam=["Suda uçucu olmayan bir madde çözülerek hazırlanan çözelti için", "Bir şekerin sudaki çözeltisi için", "Kütlesi ölçülen suya tuz eklenerek hazırlanan çözelti için",
                     "Laboratuvarda hazırlanan bir molal çözelti için"])

ka(K, ad="mol_kesri", kod="KIM-K05", sinif=10, unite=U2, kazanim="Mol kesri",
             degisken=dict(X=("X maddesinin mol kesri", ""), nx=("X maddesinin mol sayısı", "mol"), nt=("karışımın toplam mol sayısı", "mol")),
             coz={"X": ("X_X = \\frac{n_X}{n_{toplam}}", "X = \\frac{{{nx}}}{{{nt}}}"), "nx": ("n_X = X_X \\cdot n_{toplam}", "n_X = {X} \\cdot {nt}")},
             uret=lambda r: (lambda nx, nd: dict(nx=nx, nt=nx + nd, X=F(nx, nx + nd)))(ri(r, 1, 12), ri(r, 1, 12)),
             baglam=["İki gazdan oluşan bir karışım için", "Bir sıvı karışımındaki bileşen için", "Kapalı bir kaptaki gaz karışımında", "Etil alkol ve su karışımında bileşenlerden biri için"])

ka(K, ad="kaynama_yukselmesi", kod="KIM-K07", sinif=10, unite=U2, kazanim="Kaynama noktası yükselmesi",
             degisken=dict(dT=("kaynama noktası yükselmesi", "°C"), Kk=("çözücünün kaynama noktası yükselme sabiti", "°C/molal"), mo=("çözeltinin molalitesi", "molal"),
                           i=("çözünenin bir biriminden oluşan tanecik sayısı", "")),
             coz={"dT": ("\\Delta T_k = K_k \\cdot m \\cdot i", "\\Delta T = {Kk} \\cdot {mo} \\cdot {i}"), "mo": ("m = \\frac{\\Delta T_k}{K_k \\cdot i}", "m = \\frac{{{dT}}}{{{Kk} \\cdot {i}}}")},
             uret=lambda r: (lambda Kk, mo, i: dict(Kk=Kk, mo=mo, i=i, dT=Kk * mo * i))(secf(r, [F(1, 2), 1, F(3, 2), 2, 3]), secf(r, [F(1, 10), F(1, 5), F(1, 2), 1, 2, 4]), r.choice([1, 2, 3])),
             baglam=["Kaynama noktası yükselme sabiti verilen bir çözücüde hazırlanan çözelti için", "Bir çözücüye uçucu olmayan bir madde eklendiğinde",
                     "Makarna suyuna tuz eklenmesini modelleyen bir deneyde", "Uçucu olmayan bir çözünen içeren çözelti için"])

ka(K, ad="sabit_oranlar", kod="KIM-K09", sinif=9, unite=U3, kazanim="Sabit oranlar yasası",
             degisken=dict(mCa=("tepkimeye giren kalsiyum kütlesi", "g"), mO=("tepkimeye giren oksijen kütlesi", "g"), mCaO=("oluşan CaO kütlesi", "g")),
             coz={"mO": ("\\frac{m_{Ca}}{m_O} = \\frac{5}{2}", "m_O = {mCa} \\cdot \\frac{{2}}{{5}}"), "mCaO": ("m_{CaO} = m_{Ca} + m_O", "m_{{CaO}} = {mCa} + {mO}"),
                  "mCa": ("m_{Ca} = m_{CaO} \\cdot \\frac{5}{7}", "m_{{Ca}} = {mCaO} \\cdot \\frac{{5}}{{7}}")},
             uret=lambda r: (lambda k: dict(mCa=5 * k, mO=2 * k, mCaO=7 * k))(secf(r, [F(1, 2), 1, F(3, 2), 2, 3, 4, 5, 6, 8, 10, 12, 20])),
             baglam=["CaO bileşiğinde kütlece birleşme oranı $m_{Ca} / m_O = 5/2$ ise artansız tepkimede", "Kalsiyum ile oksijen artansız birleşip CaO oluşturduğunda ($m_{Ca} / m_O = 5/2$)",
                     "Kütlece birleşme oranı $5/2$ olan Ca ve O elementlerinden CaO elde edilirken", "CaO oluşumunda elementlerin kütlece oranı $m_{Ca} / m_O = 5/2$ olduğuna göre artansız tepkimede"])

H_BAG = ["Aşağıdaki tepkimeler veriliyor:", "Aynı sıcaklık ve basınçta ölçülen tepkime entalpileri şöyledir:", "Bir öğrenci Hess yasasını kullanmak için şu verileri topluyor:",
         "Standart koşullarda aşağıdaki tepkime ısıları biliniyor:"]


@K.aile(kod="KIM-K13", sinif=11, unite=U4, kazanim="Hess yasası", formlar=3)
def hess(r, f):
    h1, h2 = -10 * r.randint(5, 60), 10 * r.randint(-50, 50)
    if h2 == 0:
        raise Tekrar()
    bas = r.choice(H_BAG) + f"\n\nI. $A \\rightarrow B$ $\\quad \\Delta H_1 = {h1}$ kJ\n\nII. $B \\rightarrow C$ $\\quad \\Delta H_2 = {h2}$ kJ\n\n"
    if f == 0:
        v = h1 + h2
        return Soru(bas + "Buna göre $A \\rightarrow C$ tepkimesinin $\\Delta H$ değeri kaç kJ'dir?", v, [h1 - h2, h2 - h1, -v, h1 * h2 // abs(h2)],
                    ["Hess yasası: Tepkimeler toplanırsa entalpileri de toplanır.", f"$\\Delta H = {h1} + ({h2}) = {v}$ kJ."], f"${v}$ kJ", bicim=lambda t: m(fs(t)) + " kJ")
    if f == 1:
        v = -h1
        return Soru(bas + "Buna göre $B \\rightarrow A$ tepkimesinin $\\Delta H$ değeri kaç kJ'dir?", v, [h1, h2, -h2, v * 2],
                    ["Tepkime ters çevrilirse $\\Delta H$ işaret değiştirir.", f"$\\Delta H = -({h1}) = {v}$ kJ."], f"${v}$ kJ", bicim=lambda t: m(fs(t)) + " kJ")
    v = 2 * (h1 + h2)
    return Soru(bas + "Buna göre $2A \\rightarrow 2C$ tepkimesinin $\\Delta H$ değeri kaç kJ'dir?", v, [h1 + h2, 2 * h1 + h2, -v, 2 * (h1 - h2)],
                ["Tepkimeler toplanır, sonra katsayılar 2 ile çarpılırsa $\\Delta H$ da 2 ile çarpılır.", f"$\\Delta H = 2 \\cdot ({h1} + ({h2})) = {v}$ kJ."], f"${v}$ kJ", bicim=lambda t: m(fs(t)) + " kJ")


@K.aile(kod="KIM-K13", sinif=11, unite=U4, kazanim="Bağ enerjileri ve tepkime entalpisi", formlar=2)
def bag_enerjisi(r, f):
    hh, xx, hx = 10 * r.randint(35, 46), 10 * r.randint(15, 25), 10 * r.randint(30, 57)
    ad = r.choice([("H_2", "X_2", "HX", "H-H", "X-X", "H-X"), ("A_2", "B_2", "AB", "A-A", "B-B", "A-B")])
    v = hh + xx - 2 * hx
    bas = (f"${ad[0]}(g) + {ad[1]}(g) \\rightarrow 2{ad[2]}(g)$ tepkimesi için ortalama bağ enerjileri: {ad[3]} = {hh} kJ/mol, {ad[4]} = {xx} kJ/mol, {ad[5]} = {hx} kJ/mol veriliyor. ")
    if f == 0:
        return Soru(bas + "Tepkimenin $\\Delta H$ değeri kaç kJ'dir?", v, [hh + xx - hx, 2 * hx - hh - xx, hh + xx + 2 * hx, v - hx],
                    ["$\\Delta H = \\sum E_{kırılan} - \\sum E_{oluşan}$.", f"$\\Delta H = ({hh} + {xx}) - 2 \\cdot {hx} = {v}$ kJ."], f"${v}$ kJ", bicim=lambda t: m(fs(t)) + " kJ")
    return Soru(bas + "Tepkimede kırılan bağlar için harcanan toplam enerji kaç kJ'dir?", hh + xx, [2 * hx, hh, hh + xx + hx, hh + 2 * xx],
                ["Girenlerde birer mol " + ad[3] + " ve " + ad[4] + " bağı kırılır.", f"$E_{{kırılan}} = {hh} + {xx} = {hh + xx}$ kJ."], f"${hh + xx}$ kJ", bicim=lambda t: m(fs(t)) + " kJ", pozitif=True)


@K.aile(kod="KIM-K10", sinif=10, unite=U3, kazanim="Sınırlayıcı bileşen", formlar=2)
def sinirlayici(r, f):
    nN2, nH2 = F(r.randint(1, 12), 2), F(r.randint(1, 30), 2)
    if nH2 == 3 * nN2:
        raise Tekrar()
    urun = min(2 * nN2, F(2, 3) * nH2)
    if urun.denominator > 6:
        raise Tekrar()
    bas = f"$N_2(g) + 3H_2(g) \\rightarrow 2NH_3(g)$ tepkimesine göre ${fs(nN2)}$ mol $N_2$ ile ${fs(nH2)}$ mol $H_2$ tam verimle tepkimeye giriyor. "
    sinir = "N_2" if 2 * nN2 < F(2, 3) * nH2 else "H_2"
    if f == 0:
        return Soru(bas + "En fazla kaç mol $NH_3$ oluşur?", urun, [2 * nN2 if sinir == "H_2" else F(2, 3) * nH2, nN2 + nH2, urun * 2, urun / 2],
                    [f"$N_2$ ile ${fs(2 * nN2)}$ mol, $H_2$ ile ${fs(F(2, 3) * nH2)}$ mol $NH_3$ oluşabilir.", f"Sınırlayıcı bileşen ${sinir}$; oluşan $NH_3$: ${fs(urun)}$ mol."],
                    f"${fs(urun)}$ mol", bicim=lambda t: m(fs(t)) + " mol", pozitif=True, ince_adim=True)
    artan = nH2 - 3 * (urun / 2) if sinir == "N_2" else nN2 - urun / 2
    ad = "H_2" if sinir == "N_2" else "N_2"
    return Soru(bas + "Tepkime sonunda artan maddenin miktarı kaç moldür?", artan, [urun, nN2, nH2, artan * 2],
                [f"Sınırlayıcı bileşen ${sinir}$; oluşan $NH_3$ ${fs(urun)}$ mol.", f"Artan ${ad}$: ${fs(artan)}$ mol."], f"${fs(artan)}$ mol",
                bicim=lambda t: m(fs(t)) + " mol", pozitif=True, ince_adim=True)


# ------------------------------------------------------------------ bağlar (K03), molekül geometrisi (K04), alkanlar (K11)
ELEMENT_GRUP = {"Na": (11, 1, "metal"), "K": (19, 1, "metal"), "Mg": (12, 2, "metal"), "Ca": (20, 2, "metal"), "Al": (13, 3, "metal"),
                "O": (8, 6, "ametal"), "S": (16, 6, "ametal"), "F": (9, 7, "ametal"), "Cl": (17, 7, "ametal"), "N": (7, 5, "ametal"), "C": (6, 4, "ametal"), "H": (1, 1, "ametal")}
BAG_BAG = ["Atom numaraları ve grupları verilen", "Periyodik sistemdeki yerleri bilinen", "Bir kimya dersinde incelenen", "Laboratuvar raporunda adı geçen"]


@K.aile(kod="KIM-K03", sinif=9, unite=U1, kazanim="Kimyasal bağ türleri", formlar=6)
def bag_turu(r, f):
    metaller = [e for e, v in ELEMENT_GRUP.items() if v[2] == "metal"]
    ametaller = [e for e, v in ELEMENT_GRUP.items() if v[2] == "ametal" and e != "H"]
    bag = r.choice(BAG_BAG)
    if f == 0:
        a, b = (r.choice(metaller), r.choice(ametaller)) if r.random() < 0.5 else tuple(r.sample(ametaller, 2))
        dogru = "iyonik bağ" if ELEMENT_GRUP[a][2] == "metal" else "kovalent bağ"
        ga, gb = ELEMENT_GRUP[a][1], ELEMENT_GRUP[b][1]
        return Soru(f"{bag} {a} ({ga}A grubu) ve {b} ({gb}A grubu) elementleri arasında oluşan bileşikteki bağ türü aşağıdakilerden hangisidir?", dogru,
                    cozum=[f"{a} bir {ELEMENT_GRUP[a][2]}, {b} bir {ELEMENT_GRUP[b][2]}dir.", "Metal ile ametal arasında elektron alışverişiyle iyonik bağ, ametaller arasında elektron ortaklaşmasıyla kovalent bağ oluşur."],
                    sonuc=dogru, secenekler=[dogru] + [x for x in ["iyonik bağ", "kovalent bağ", "metalik bağ", "hidrojen bağı", "London kuvveti"] if x != dogru][:4], sirali=False, bicim=lambda x: x)
    if f == 1:
        a, b = r.choice(metaller), r.choice([x for x in ametaller if x not in ("C", "N")])
        ya, yb = ELEMENT_GRUP[a][1], 8 - ELEMENT_GRUP[b][1]
        g = math.gcd(ya, yb)
        na, nb = yb // g, ya // g
        dogru = f"{a}{'_' + str(na) if na > 1 else ''}{b}{'_' + str(nb) if nb > 1 else ''}"
        yanlis = {f"{a}{b}", f"{a}_2{b}", f"{a}{b}_2", f"{a}_2{b}_3", f"{a}_3{b}_2", f"{a}{b}_3"} - {dogru}
        return Soru(f"{bag} {a} ({ya}A grubu) ve {b} ({ELEMENT_GRUP[b][1]}A grubu) elementlerinin oluşturduğu iyonik bileşiğin formülü aşağıdakilerden hangisidir?", dogru,
                    cozum=[f"{a} atomu ${ya}$ elektron vererek $+{ya}$, {b} atomu ${yb}$ elektron alarak $-{yb}$ yüklü iyon oluşturur.", f"Yükler dengelenince formül ${dogru}$ olur."],
                    sonuc=f"${dogru}$", secenekler=[dogru] + sorted(yanlis)[:4], sirali=False, bicim=lambda x: m(x))
    if f == 3:
        hb = ["H_2O", "NH_3", "HF", "CH_3OH", "C_2H_5OH"]
        yok = ["CH_4", "H_2S", "CO_2", "HCl", "CCl_4", "PH_3", "C_2H_6", "BF_3", "N_2", "O_2"]
        d = r.choice(hb)
        return Soru(f"{bag} aşağıdaki maddelerden hangisinin molekülleri arasında hidrojen bağı bulunur?", d,
                    cozum=["Hidrojen bağı, F, O ya da N atomuna bağlı H atomu ile komşu moleküldeki F, O ya da N atomu arasında oluşur.", f"Seçeneklerden yalnızca ${d}$ bu koşulu sağlar."],
                    sonuc=f"${d}$", secenekler=[d] + r.sample(yok, 4), sirali=False, bicim=lambda x: m(x))
    if f == 4:
        apolar = ["CO_2", "CH_4", "BF_3", "CCl_4", "BeH_2", "CS_2", "SiH_4", "N_2", "O_2", "Cl_2"]
        polar = ["H_2O", "NH_3", "HCl", "H_2S", "PH_3", "HF", "NF_3", "OF_2"]
        d = r.choice(apolar)
        return Soru(f"{bag} aşağıdaki moleküllerden hangisi apolardır?", d,
                    cozum=["Bağ polaritelerinin vektörel toplamı sıfır olan simetrik moleküller apolardır.", f"${d}$ simetrik yapıdadır; diğerlerinde dipol momenti sıfırdan farklıdır."],
                    sonuc=f"${d}$", secenekler=[d] + r.sample(polar, 4), sirali=False, bicim=lambda x: m(x))
    if f == 5:
        e2 = r.choice(["H_2", "N_2", "O_2", "F_2", "Cl_2", "Br_2", "I_2"])
        k2 = r.choice(["HCl", "H_2O", "NH_3", "HF", "CO_2", "CH_4"])
        if r.random() < 0.5:
            d, ad = "apolar kovalent bağ", e2
            neden = "Aynı ametalin iki atomu arasında elektronlar eşit paylaşılır."
        else:
            d, ad = "polar kovalent bağ", k2
            neden = "Farklı ametal atomları arasında elektronlar elektronegatifliği büyük olan atoma daha yakındır."
        return Soru(f"{bag} ${ad}$ molekülündeki atomlar arası bağın türü aşağıdakilerden hangisidir?", d, cozum=[neden, f"Bu nedenle ${ad}$ molekülünde {d} vardır."],
                    sonuc=d, secenekler=[d] + [x for x in ["apolar kovalent bağ", "polar kovalent bağ", "iyonik bağ", "metalik bağ", "hidrojen bağı"] if x != d][:4], sirali=False, bicim=lambda x: x)
    e = r.choice(["Na", "K", "Mg", "Ca", "Al", "O", "S", "F", "Cl", "N"])
    z, g, tur = ELEMENT_GRUP[e]
    q = g if tur == "metal" else -(8 - g)
    return Soru(f"{bag} {e} atomu (atom numarası {z}) kararlı iyonunu oluşturduğunda iyonun elektron sayısı kaç olur?", z - q, [z, z + q, 8, z - q + 2 if z - q + 2 != z else z - q + 4],
                [f"{e}, {g}A grubunda bir {tur}dir; " + (f"${g}$ elektron vererek $+{g}$ yüklü olur." if tur == "metal" else f"${8 - g}$ elektron alarak $-{8 - g}$ yüklü olur."),
                 f"Elektron sayısı: ${z} - ({q:+d}) = {z - q}$."], f"${z - q}$")


VSEPR = [("CH_4", "AX_4", "düzgün dörtyüzlü", "sp^3", "109,5°"), ("NH_3", "AX_3E", "üçgen piramit", "sp^3", "107°"), ("H_2O", "AX_2E_2", "kırık doğru (açısal)", "sp^3", "104,5°"),
         ("CO_2", "AX_2", "doğrusal", "sp", "180°"), ("BF_3", "AX_3", "düzlem üçgen", "sp^2", "120°"), ("BeH_2", "AX_2", "doğrusal", "sp", "180°"),
         ("SiH_4", "AX_4", "düzgün dörtyüzlü", "sp^3", "109,5°"), ("CCl_4", "AX_4", "düzgün dörtyüzlü", "sp^3", "109,5°"), ("PH_3", "AX_3E", "üçgen piramit", "sp^3", "yaklaşık 93°"),
         ("H_2S", "AX_2E_2", "kırık doğru (açısal)", "sp^3", "yaklaşık 92°"), ("BCl_3", "AX_3", "düzlem üçgen", "sp^2", "120°"), ("CS_2", "AX_2", "doğrusal", "sp", "180°"),
         ("NF_3", "AX_3E", "üçgen piramit", "sp^3", "yaklaşık 102°"), ("OF_2", "AX_2E_2", "kırık doğru (açısal)", "sp^3", "yaklaşık 103°")]
GEO = ["düzgün dörtyüzlü", "üçgen piramit", "kırık doğru (açısal)", "doğrusal", "düzlem üçgen"]
VS_BAG = ["Merkez atomunun bağ ve ortaklanmamış elektron çifti sayıları dikkate alındığında", "VSEPR kuramına göre", "Lewis yapısı çizildiğinde", "Değerlik kabuğu elektron çifti itmesi kuramına göre"]


@K.aile(kod="KIM-K04", sinif=12, unite=U1, kazanim="Molekül geometrisi ve hibritleşme", formlar=6)
def vsepr(r, f):
    ad, ax, geo, hib, aci = r.choice(VSEPR)
    bag = r.choice(VS_BAG)
    if f == 0:
        return Soru(f"{bag} ${ad}$ molekülünün geometrisi aşağıdakilerden hangisidir?", geo, cozum=[f"${ad}$ molekülünün VSEPR gösterimi ${ax}$'tir.", f"Bu gösterime karşılık gelen geometri {geo} olur."],
                    sonuc=geo, secenekler=[geo] + [g for g in GEO if g != geo][:4], sirali=False, bicim=lambda x: x)
    if f == 1:
        hl = ["sp", "sp^2", "sp^3", "sp^3d", "sp^3d^2"]
        return Soru(f"{bag} ${ad}$ molekülünde merkez atomun hibritleşme türü aşağıdakilerden hangisidir?", hib, cozum=[f"VSEPR gösterimi ${ax}$: merkez atom çevresinde {len(re.findall('X|E', ax.replace('_2', 'XX').replace('_3', 'XXX').replace('_4', 'XXXX')))} elektron bölgesi bulunur." if False else f"VSEPR gösterimi ${ax}$.", f"Bu elektron bölgesi sayısı ${hib}$ hibritleşmesine karşılık gelir."],
                    sonuc=f"${hib}$", secenekler=[hib] + [h for h in hl if h != hib], sirali=False, bicim=lambda x: m(x))
    if f == 3:
        return Soru(f"{bag} ${ad}$ molekülündeki bağ açısı yaklaşık kaç derecedir?", aci, cozum=[f"${ad}$ molekülünün gösterimi ${ax}$, geometrisi {geo}dir.", f"Bu yapıda bağ açısı {aci} olur."],
                    sonuc=aci, secenekler=[aci] + [x for x in ["180°", "120°", "109,5°", "107°", "104,5°", "90°"] if x != aci][:4], sirali=False, bicim=lambda x: x)
    if f == 4:
        polar = "E" in ax
        d = "polar" if polar else "apolar"
        return Soru(f"{bag} ${ad}$ molekülü polar mıdır, apolar mıdır?", d, cozum=[f"${ad}$ molekülünün gösterimi ${ax}$, geometrisi {geo}dir.",
                    "Merkez atomda ortaklanmamış elektron çifti varsa yük dağılımı simetrik olmaz ve molekül polardır." if polar else "Aynı atomlar merkez atom çevresinde simetrik dizildiği için bağ dipolleri birbirini yok eder; molekül apolardır."],
                    sonuc=d, secenekler=["polar", "apolar", "iyonik", "metalik", "hem polar hem apolar"], sirali=False, bicim=lambda x: x)
    if f == 5:
        e = ax.count("E") + (1 if "E_2" in ax else 0)
        return Soru(f"{bag} ${ad}$ molekülünde merkez atom üzerinde kaç ortaklanmamış elektron çifti bulunur?", e, [x for x in (0, 1, 2, 3, 4) if x != e],
                    [f"${ad}$ molekülünün VSEPR gösterimi ${ax}$.", f"$E$ harfinin sayısı ortaklanmamış elektron çifti sayısını verir: ${e}$."], f"${e}$")
    return Soru(f"{bag} ${ad}$ molekülünün VSEPR gösterimi aşağıdakilerden hangisidir?", ax, cozum=[f"${ad}$ molekülünde merkez atoma bağlı atomlar ve ortaklanmamış elektron çiftleri sayılır.", f"Gösterim ${ax}$ ve geometri {geo} olur."],
                sonuc=f"${ax}$", secenekler=[ax] + [x for x in ["AX_4", "AX_3E", "AX_2E_2", "AX_2", "AX_3"] if x != ax][:4], sirali=False, bicim=lambda x: m(x))


ALKAN_AD = {1: "metan", 2: "etan", 3: "propan", 4: "bütan", 5: "pentan", 6: "hekzan", 7: "heptan", 8: "oktan", 9: "nonan", 10: "dekan"}
AL_BAG = ["Düz zincirli alkanlar için", "Doymuş hidrokarbonlar ($C_nH_{2n+2}$) için", "Petrolün bileşenlerinden biri olan", "Organik kimya dersinde incelenen"]


@K.aile(kod="KIM-K11", sinif=12, unite=U3, kazanim="Alkanlar ve genel formül", formlar=8)
def alkan(r, f):
    n = r.randint(1, 10)
    ad = ALKAN_AD[n]
    bag = r.choice(AL_BAG)
    H = 2 * n + 2
    if f == 0:
        return Soru(f"{bag} {ad} molekülünde kaç hidrojen atomu bulunur?", H, [2 * n, 2 * n - 2 if n > 1 else 4, n + 2, H + 2],
                    ["Alkanların genel formülü $C_nH_{2n+2}$'dir.", f"{O_ad(ad)} için $n = {n}$: $2 \\cdot {n} + 2 = {H}$."], f"${H}$")
    if f == 1:
        Ma = 12 * n + H
        return Soru(f"{bag} {ad} ($C_{{{n}}}H_{{{H}}}$) bileşiğinin mol kütlesi kaç g/mol'dür? (C = 12, H = 1)", Ma, [12 * n, Ma + 2, Ma - 2, 13 * n],
                    [f"Formül $C_{{{n}}}H_{{{H}}}$.", f"$M_A = {n} \\cdot 12 + {H} \\cdot 1 = {Ma}$ g/mol."], f"${Ma}$ g/mol", bicim=lambda t: m(fs(t)) + " g/mol", pozitif=True)
    if f == 3:
        return Soru(f"{bag} molekül formülü $C_{{{n}}}H_{{{H}}}$ olan düz zincirli alkanın adı aşağıdakilerden hangisidir?", ad,
                    cozum=["Alkanların adı karbon sayısını gösteren kök ve -an ekinden oluşur.", f"${n}$ karbonlu düz zincirli alkan {ad}dır."],
                    sonuc=ad, secenekler=[ad] + r.sample([v for k, v in ALKAN_AD.items() if k != n], 4), sirali=False, bicim=lambda x: x)
    if f == 4:
        x = r.randint(1, 6)
        return Soru(f"{bag} ${x}$ mol {ad} tamamen yandığında kaç mol $CO_2$ oluşur?", x * n, [x, n, x * (n + 1), x * H],
                    [f"Her {ad} molekülünde ${n}$ karbon atomu vardır; her karbon bir $CO_2$ oluşturur.", f"${x} \\cdot {n} = {x * n}$ mol $CO_2$."], f"${x * n}$ mol", bicim=lambda t: m(fs(t)) + " mol", pozitif=True)
    if f == 5:
        return Soru(f"{bag} molekülünde ${H}$ hidrojen atomu bulunan düz zincirli alkan kaç karbonludur?", n, [H // 2, n + 1, n - 1 if n > 1 else n + 2, H - 2],
                    ["Alkanlarda $H = 2n + 2$'dir.", f"$2n + 2 = {H} \\Rightarrow n = {n}$."], f"${n}$")
    if f == 6:
        x = r.randint(1, 6)
        return Soru(f"{bag} ${x}$ mol {ad} tamamen yandığında kaç mol $H_2O$ oluşur?", x * (n + 1), [x * n, x * H, n + 1, x * (n + 2)],
                    [f"Her {ad} molekülündeki ${H}$ hidrojen atomu ${n + 1}$ su molekülü oluşturur.", f"${x} \\cdot {n + 1} = {x * (n + 1)}$ mol $H_2O$."], f"${x * (n + 1)}$ mol", bicim=lambda t: m(fs(t)) + " mol", pozitif=True)
    if f == 7:
        Ma = 12 * n + H
        x = secf(r, [F(1, 2), 1, 2, 3, 4, 5])
        return Soru(f"{bag} ${fs(Ma * x)}$ g {ad} kaç moldür? (C = 12, H = 1)", x, [x * 2, x + 1, Ma * x, F(1, 2) if x != F(1, 2) else 4],
                    [f"$C_{{{n}}}H_{{{H}}}$ için $M_A = {Ma}$ g/mol.", f"$n = \\frac{{{fs(Ma * x)}}}{{{Ma}}} = {fs(x)}$ mol."], f"${fs(x)}$ mol", bicim=lambda t: m(fs(t)) + " mol", pozitif=True, ince_adim=True)
    O2 = F(3 * n + 1, 2)
    return Soru(f"{bag} 1 mol {ad} tamamen yandığında kaç mol $O_2$ harcanır?", O2, [n, F(3 * n, 2), n + 1, 2 * n + 1],
                [f"$C_{{{n}}}H_{{{H}}} + \\frac{{3n + 1}}{{2}} O_2 \\rightarrow n CO_2 + (n + 1) H_2O$.", f"$n = {n}$ için $\\frac{{3 \\cdot {n} + 1}}{{2}} = {fs(O2)}$ mol."], f"${fs(O2)}$ mol",
                bicim=lambda t: m(fs(t)) + " mol", pozitif=True, ince_adim=True)


def O_ad(t):
    return t[0].upper() + t[1:]
