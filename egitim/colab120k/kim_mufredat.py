"""Kimya — Maarif uyumlu müfredat haritası (4 ünite · 19 öğrenme çıktısı), aile eşlemesi ve el ile yazılmış kanonik bilgiler.

Maarif kimya temaları her sınıfta Etkileşim, Çeşitlilik ve Sürdürülebilirlik'tir (veri/uzman/maarif/maarif_temalar.json).
Öğrenme çıktısı kodları (KIM-Kxx) bu veri setinin iç kodlarıdır. Kavramsal ve görsel soruların bir bölümü kullanıcının kendi
hazırladığı Kimya setinden (veri/colab-100k/parca-04.jsonl; 100K'da temizlenmiş) gelir; sayısal sorular bu adımda yazılan
müfredat düzeyi formül aileleridir (colab120k/sablon120/kim4.py).
"""

UNITELER = {
    1: dict(ad="1. Ünite: Atom, Periyodik Sistem ve Etkileşimler", maarif_tema="Etkileşim", siniflar=[9, 12]),
    2: dict(ad="2. Ünite: Maddenin Hâlleri, Gazlar ve Çözeltiler", maarif_tema="Çeşitlilik", siniflar=[9, 10]),
    3: dict(ad="3. Ünite: Kimyasal Tepkimeler, Hesaplamalar ve Organik Kimya", maarif_tema="Etkileşim; Sürdürülebilirlik", siniflar=[9, 10, 11, 12]),
    4: dict(ad="4. Ünite: Tepkimelerde Enerji, Hız, Denge, Asit-Baz ve Elektrokimya", maarif_tema="Etkileşim; Sürdürülebilirlik", siniflar=[11, 12]),
}

KAZANIMLAR = {
    "KIM-K01": (1, "Atomun yapısını, izotopları ve iyonlardaki tanecik sayılarını açıklar.", [9], "maarif", "04"),
    "KIM-K02": (1, "Elektron dizilimiyle periyodik sistem ve periyodik özellikler arasında ilişki kurar.", [9], "maarif", "04"),
    "KIM-K03": (1, "Kimyasal türler arası etkileşimleri ve kimyasal bağları açıklar.", [9], "maarif", "04"),
    "KIM-K04": (1, "Molekül geometrisini ve hibritleşmeyi yorumlar.", [12], "maarif_gecis", "04"),
    "KIM-K05": (2, "Gaz yasalarını, gaz karışımlarını ve mol kesrini kullanır.", [10], "maarif", "04"),
    "KIM-K06": (2, "Çözelti derişimlerini hesaplar ve çözelti hazırlar.", [9, 10], "maarif", "04"),
    "KIM-K07": (2, "Çözünürlüğü ve koligatif özellikleri inceler.", [10], "maarif", "04"),
    "KIM-K08": (3, "Mol kavramını, mol kütlesini ve molar hacmi kullanır.", [10], "maarif", "04"),
    "KIM-K09": (3, "Kimyasal tepkimelerde kütlenin korunumu, sabit oranlar ve mol oranlarıyla hesap yapar.", [9, 10], "maarif", "04"),
    "KIM-K10": (3, "Sınırlayıcı bileşeni ve tepkime verimini belirler.", [10], "maarif", "04"),
    "KIM-K11": (3, "Organik bileşikleri ve sürdürülebilir kimyayı tanır.", [9, 12], "maarif", "04"),
    "KIM-K12": (3, "Organik tepkimeleri ve sürdürülebilir süreçleri yorumlar.", [11, 12], "maarif", "04"),
    "KIM-K13": (4, "Tepkimelerde enerji değişimini, Hess yasasını ve bağ enerjilerini kullanır.", [11], "maarif", "04"),
    "KIM-K14": (4, "Tepkime hızını ve hıza etki eden etmenleri inceler.", [11], "maarif", "04"),
    "KIM-K15": (4, "Kimyasal dengeyi ve dengeye etki eden etmenleri inceler.", [11], "maarif", "04"),
    "KIM-K16": (4, "Asitleri, bazları ve pH kavramını kullanır.", [11], "maarif", "04"),
    "KIM-K17": (4, "Zayıf asit-baz dengelerini, tampon çözeltileri ve titrasyonu yorumlar.", [11], "maarif", "04"),
    "KIM-K18": (4, "Elektrokimyasal hücreleri ve elektrolizi inceler.", [12], "maarif_gecis", "04"),
    "KIM-K19": (3, "Kimya bilgisini çok adımlı ve günlük hayatla ilişkili problemlerde bütünleştirir.", [11, 12], "maarif", "04"),
}

RESMI_KOD = {}

AILE_KAZANIM = {
    "atom_sayilari": "KIM-K01", "izotop": "KIM-K01", "iyon_sayilari": "KIM-K01", "elektron_dizilimi": "KIM-K02",
    "avogadro": "KIM-K05", "charles": "KIM-K05", "gay_lussac": "KIM-K05", "dalton": "KIM-K05", "mol_kesri": "KIM-K05",
    "molarite": "KIM-K06", "molarite_kutle": "KIM-K19", "kutlece_yuzde": "KIM-K06", "seyreltme": "KIM-K06", "karistirma": "KIM-K06", "ppm": "KIM-K06", "molalite": "KIM-K06",
    "cozunurluk": "KIM-K07", "donma_alcalmasi": "KIM-K07", "kaynama_yukselmesi": "KIM-K07", "cozunurluk_grafigi": "KIM-K07",
    "mol_kutle": "KIM-K08", "mol_hacim": "KIM-K08", "bilesik_mol_kutlesi": "KIM-K08",
    "amonyak": "KIM-K09", "su_olusumu": "KIM-K09", "metan_yanmasi": "KIM-K09", "kirec_tasi": "KIM-K09", "magnezyum_asit": "KIM-K09", "sabit_oranlar": "KIM-K09",
    "tepkime_verimi": "KIM-K10", "sinirlayici": "KIM-K10",
    "yanma_isisi": "KIM-K13", "yanma_kutle": "KIM-K19", "enerji_diyagrami": "KIM-K13", "hess": "KIM-K13", "bag_enerjisi": "KIM-K13",
    "tepkime_hizi": "KIM-K14", "hiz_denklemi": "KIM-K14", "hiz_grafigi": "KIM-K14",
    "denge_sabiti": "KIM-K15", "denge_kare": "KIM-K15",
    "ph_hesap": "KIM-K16", "titrasyon": "KIM-K17",
    "elektroliz_yuk": "KIM-K18", "bakir_kaplama": "KIM-K18",
    "bag_turu": "KIM-K03", "vsepr": "KIM-K04", "alkan": "KIM-K11",
}

# kullanıcı setindeki ünite adı → öğrenme çıktısı
UNITE_KAZANIM = {
    "Atom ve Periyodik Sistem": "KIM-K02", "Kimyasal Türler Arası Etkileşimler": "KIM-K03", "Molekül Geometrisi ve Hibritleşme": "KIM-K04",
    "Organik Bileşikler ve Sürdürülebilirlik": "KIM-K11", "Organik Reaksiyonlar ve Sürdürülebilirlik": "KIM-K12", "Karma İleri Düzey Sentez (Maarif Modeli)": "KIM-K19",
    "Kimyasal Tepkimelerde Enerji": "KIM-K13", "Kimyasal Tepkimelerde Hız": "KIM-K14", "Kimyasal Tepkimelerde Denge": "KIM-K15",
    "Sulu Çözelti Dengeleri (Asit-Baz)": "KIM-K16", "Sulu Çözelti Dengeleri (Zayıf Asit-Baz & Tampon)": "KIM-K17", "Sulu Çözelti Dengeleri (Titrasyon)": "KIM-K17",
    "Sulu Çözelti Dengeleri (Tampon)": "KIM-K17", "Sulu Çözelti Dengeleri (İndikatör)": "KIM-K17", "Kimya ve Elektrik": "KIM-K18",
}

BECERI_AILELER = {"ppm", "kirec_tasi", "magnezyum_asit", "metan_yanmasi", "tepkime_verimi", "sinirlayici", "cozunurluk_grafigi", "hiz_grafigi", "enerji_diyagrami",
                  "donma_alcalmasi", "kaynama_yukselmesi", "titrasyon", "bakir_kaplama", "seyreltme", "karistirma", "cozunurluk"}

BILGI_HAVUZU = {}
HATA = {}

BILGILER = [
    ("atom_sayilari", "tanım", "kütle numarası", "Bir atomun kütle numarası, çekirdeğindeki proton ve nötron sayılarının toplamıdır: $A = Z + N$.", "Atom numarası ($Z$) proton sayısına eşittir ve elementi belirler.", ["A = Z + N", "kütle numarası"]),
    ("izotop", "tanım", "izotop atomlar", "Proton sayıları aynı, nötron sayıları farklı atomlara izotop denir. Elementin ortalama atom kütlesi, izotop kütlelerinin doğada bulunma yüzdelerine göre ağırlıklı ortalamasıdır.", "İzotopların kimyasal özellikleri aynı, fiziksel özellikleri farklıdır.", ["izotop", "ortalama"]),
    ("iyon_sayilari", "kural", "iyonlarda elektron sayısı", "Bir iyonun elektron sayısı, proton sayısından iyon yükünün çıkarılmasıyla bulunur: $e = Z - q$. Katyonlar elektron vermiş, anyonlar elektron almış taneciklerdir.", "Örneğin $_{12}Mg^{2+}$ iyonunda 10 elektron vardır.", ["elektron", "yük"]),
    ("bag_turu", "kural", "iyonik ve kovalent bağ", "Metal ve ametal atomları arasında elektron alışverişiyle iyonik bağ, ametal atomları arasında elektron ortaklaşmasıyla kovalent bağ oluşur. İyonik bileşiklerde formül, iyon yüklerinin toplamı sıfır olacak biçimde yazılır.", "Örneğin $Mg^{2+}$ ve $Cl^-$ iyonlarından $MgCl_2$ oluşur.", ["iyonik", "kovalent", "bağ"]),
    ("vsepr", "kural", "VSEPR kuramı", "Merkez atom çevresindeki bağlayıcı ve bağlayıcı olmayan elektron çiftleri birbirini en uzak konumda tutacak biçimde yerleşir; $AX_4$ düzgün dörtyüzlü, $AX_3E$ üçgen piramit, $AX_2E_2$ kırık doğru, $AX_3$ düzlem üçgen, $AX_2$ doğrusaldır.", "Ortaklanmamış elektron çiftleri bağ açısını küçültür.", ["vsepr", "geometri", "hibrit"]),
    ("alkan", "formül", "alkanlar", "Alkanlar yalnızca tekli C-C bağı içeren doymuş hidrokarbonlardır; genel formülleri $C_nH_{2n+2}$'dir.", "Örneğin propan $C_3H_8$, bütan $C_4H_{10}$ formüllüdür.", ["c_nh_{2n+2}", "alkan"]),
    ("elektron_dizilimi", "kural", "elektron dizilimi ve periyodik sistem", "Temel hâldeki atomda elektronlar orbitallere enerji sırasına göre ($1s, 2s, 2p, 3s, 3p, 4s, 3d, 4p$) yerleşir. En yüksek temel enerji düzeyi periyot numarasını, baş grup elementlerinde son katmandaki elektron sayısı grup numarasını verir.", "Örneğin $1s^2 2s^2 2p^6 3s^2 3p^5$ dizilimli element 3. periyot 7A grubundadır.", ["dizilim", "periyot", "grup"]),
    ("avogadro", "yasa", "Avogadro yasası", "Aynı sıcaklık ve basınçta gazların hacmi mol sayısıyla doğru orantılıdır: $\\frac{V_1}{n_1} = \\frac{V_2}{n_2}$.", "Aynı koşullarda eşit hacimdeki gazlar eşit sayıda tanecik içerir.", ["\\frac{V_1}{n_1}", "avogadro"]),
    ("charles", "yasa", "Charles yasası", "Sabit basınçta belirli miktardaki bir gazın hacmi mutlak sıcaklıkla doğru orantılıdır: $\\frac{V_1}{T_1} = \\frac{V_2}{T_2}$.", "Hesaplarda sıcaklık mutlaka kelvin cinsinden kullanılır.", ["\\frac{V_1}{T_1}", "charles"]),
    ("gay_lussac", "yasa", "Gay-Lussac yasası", "Sabit hacimde belirli miktardaki bir gazın basıncı mutlak sıcaklıkla doğru orantılıdır: $\\frac{P_1}{T_1} = \\frac{P_2}{T_2}$.", "Kapalı bir kaptaki gaz ısıtılırsa basıncı artar.", ["\\frac{P_1}{T_1}", "basınç"]),
    ("dalton", "yasa", "Dalton kısmi basınçlar yasası", "Bir gaz karışımının toplam basıncı, bileşenlerin kısmi basınçları toplamıdır. Bir gazın kısmi basıncı mol kesri ile toplam basıncın çarpımıdır: $P_X = X_X \\cdot P_{toplam}$.", "Mol kesri büyük olan gazın kısmi basıncı da büyüktür.", ["kısmi basınç", "P_{toplam}"]),
    ("mol_kesri", "tanım", "mol kesri", "Bir karışımdaki bileşenin mol kesri, o bileşenin mol sayısının toplam mol sayısına oranıdır: $X_X = \\frac{n_X}{n_{toplam}}$. Bileşenlerin mol kesirleri toplamı 1'dir.", "Mol kesrinin birimi yoktur.", ["mol kesri", "n_{toplam}"]),
    ("molarite", "tanım", "molar derişim", "Molar derişim (molarite), 1 litre çözeltide çözünmüş maddenin mol sayısıdır: $M = \\frac{n}{V}$.", "Birimi mol/L ya da M'dir.", ["\\frac{n}{V}", "molar"]),
    ("molarite_kutle", "kural", "kütleden molar derişim", "Kütlesi $m$, mol kütlesi $M_A$ olan madde $V$ litre çözeltide çözünmüşse molar derişim $M = \\frac{m}{M_A \\cdot V}$ olur.", "Önce kütle mol sayısına çevrilir, sonra hacme bölünür.", ["M_A \\cdot V", "molar"]),
    ("kutlece_yuzde", "tanım", "kütlece yüzde derişim", "Kütlece yüzde derişim, 100 g çözeltide çözünmüş maddenin gram cinsinden kütlesidir: $\\% = \\frac{m_{çözünen}}{m_{çözelti}} \\cdot 100$.", "Çözelti kütlesi, çözünen ve çözücü kütlelerinin toplamıdır.", ["\\cdot 100", "kütlece"]),
    ("seyreltme", "kural", "seyreltme", "Bir çözeltiye saf su eklendiğinde çözünen madde miktarı değişmez: $M_1 V_1 = M_2 V_2$.", "Hacim iki katına çıkarsa derişim yarıya iner.", ["M_1 V_1", "seyrelt"]),
    ("karistirma", "kural", "çözelti karıştırma", "Aynı maddenin farklı derişimli çözeltileri karıştırılırsa karışımın derişimi $M_s = \\frac{M_1 V_1 + M_2 V_2}{V_1 + V_2}$ olur.", "Karışımın derişimi, karıştırılan derişimler arasında bir değerdir.", ["M_s", "karışım"]),
    ("ppm", "tanım", "ppm", "Milyonda bir kısım (ppm), çok seyreltik çözeltilerin derişimidir; 1 kg çözeltideki çözünenin miligram cinsinden kütlesine eşittir.", "İçme suyundaki mineral miktarları genellikle ppm ile verilir.", ["ppm", "mg"]),
    ("molalite", "tanım", "molal derişim", "Molalite, 1 kg çözücüde çözünmüş maddenin mol sayısıdır: $m = \\frac{n_{çözünen}}{m_{çözücü} (kg)}$.", "Molalite sıcaklıkla değişmez; bu yüzden koligatif özelliklerde kullanılır.", ["molal", "çözücü"]),
    ("cozunurluk", "tanım", "çözünürlük", "Bir maddenin belirli sıcaklık ve basınçta 100 g suda çözünebilen en fazla miktarına çözünürlük denir.", "Katıların sudaki çözünürlüğü genellikle sıcaklıkla artar; gazlarınki azalır.", ["çözünürlük", "100"]),
    ("cozunurluk_grafigi", "kural", "doygun çözeltinin soğutulması", "Doygun bir çözelti, çözünürlüğün azaldığı sıcaklığa soğutulursa iki sıcaklıktaki çözünürlük farkı kadar madde (100 g su için) çöker.", "Su kütlesi 100 g'dan farklıysa çöken miktar orantıyla bulunur.", ["çöker", "çözünürlük"]),
    ("donma_alcalmasi", "formül", "donma noktası alçalması", "Uçucu olmayan bir madde çözülünce çözeltinin donma noktası düşer: $\\Delta T_d = K_d \\cdot m \\cdot i$.", "$i$, çözünenin bir biriminden oluşan tanecik sayısıdır; NaCl için 2'dir.", ["K_d", "donma"]),
    ("kaynama_yukselmesi", "formül", "kaynama noktası yükselmesi", "Uçucu olmayan bir madde çözülünce çözeltinin kaynama noktası yükselir: $\\Delta T_k = K_k \\cdot m \\cdot i$.", "Koligatif özellikler çözünenin türüne değil tanecik derişimine bağlıdır.", ["K_k", "kaynama"]),
    ("mol_kutle", "formül", "mol ve kütle", "Bir maddenin mol sayısı, kütlesinin mol kütlesine bölümüdür: $n = \\frac{m}{M_A}$.", "1 mol madde Avogadro sayısı ($6{,}02 \\cdot 10^{23}$) kadar tanecik içerir.", ["\\frac{m}{M_A}", "mol"]),
    ("mol_hacim", "kural", "molar hacim", "Normal koşullarda (0 °C, 1 atm) 1 mol ideal gaz 22,4 L hacim kaplar: $V = n \\cdot 22{,}4$.", "Oda koşullarında (25 °C, 1 atm) 1 mol gaz yaklaşık 24,5 L hacim kaplar.", ["22{,}4", "normal koşul"]),
    ("bilesik_mol_kutlesi", "kural", "mol kütlesi hesabı", "Bir bileşiğin mol kütlesi, formüldeki atomların atom kütlelerinin atom sayılarıyla çarpılıp toplanmasıyla bulunur.", "Örneğin $H_2O$ için $2 \\cdot 1 + 16 = 18$ g/mol'dür.", ["mol kütlesi", "atom kütle"]),
    ("amonyak", "kural", "tepkimede mol oranları", "Denkleştirilmiş tepkimedeki katsayılar, maddelerin mol sayıları arasındaki oranı gösterir. $N_2 + 3H_2 \\rightarrow 2NH_3$ tepkimesinde 1 mol $N_2$ ile 2 mol $NH_3$ oluşur.", "Katsayılar kütle oranını değil mol oranını verir.", ["n_{nh_3}", "katsayı"]),
    ("su_olusumu", "yasa", "kütlenin korunumu", "Kimyasal tepkimelerde tepkimeye giren maddelerin kütleleri toplamı, oluşan ürünlerin kütleleri toplamına eşittir.", "Su oluşumunda hidrojen ve oksijen kütlece 1:8 oranında birleşir.", ["m_{h_2o}", "korunum"]),
    ("metan_yanmasi", "kural", "yanma tepkimesi", "Hidrokarbonların tam yanmasında karbondioksit ve su oluşur: $CH_4 + 2O_2 \\rightarrow CO_2 + 2H_2O$.", "1 mol metan yanınca 1 mol (44 g) $CO_2$ oluşur.", ["ch_4", "yanma"]),
    ("kirec_tasi", "kural", "ısıyla ayrışma", "Kireç taşı ısıtılınca sönmemiş kireç ve karbondioksite ayrışır: $CaCO_3 \\rightarrow CaO + CO_2$.", "100 g $CaCO_3$ ayrıştığında 56 g $CaO$ ve normal koşullarda 22,4 L $CO_2$ oluşur.", ["caco_3", "cao"]),
    ("magnezyum_asit", "kural", "aktif metal ve asit", "Aktif metaller asitlerle tepkimeye girerek tuz ve hidrojen gazı oluşturur: $Mg + 2HCl \\rightarrow MgCl_2 + H_2$.", "1 mol Mg harcandığında 1 mol $H_2$ gazı açığa çıkar.", ["mg", "h_2"]),
    ("sabit_oranlar", "yasa", "sabit oranlar yasası", "Bir bileşiği oluşturan elementlerin kütleleri arasında sabit bir oran vardır.", "CaO bileşiğinde kalsiyumun oksijene kütlece oranı $40/16 = 5/2$'dir.", ["oran", "\\frac{5}{2}"]),
    ("tepkime_verimi", "formül", "tepkime verimi", "Tepkime verimi, gerçekte elde edilen ürün miktarının kuramsal olarak beklenen miktara oranının yüzdesidir.", "Yan tepkimeler ve kayıplar nedeniyle verim genellikle %100'den küçüktür.", ["verim", "kuramsal"]),
    ("sinirlayici", "tanım", "sınırlayıcı bileşen", "Tepkimede tamamen harcanan ve oluşan ürün miktarını belirleyen maddeye sınırlayıcı bileşen denir; diğer madde artar.", "Sınırlayıcı bileşeni bulmak için her girenin oluşturabileceği ürün miktarı karşılaştırılır.", ["sınırlayıcı", "artan"]),
    ("yanma_isisi", "tanım", "tepkime entalpisi", "Sabit basınçta bir tepkimede alınan ya da verilen ısıya tepkime entalpisi ($\\Delta H$) denir. Ekzotermik tepkimelerde $\\Delta H < 0$, endotermik tepkimelerde $\\Delta H > 0$'dır.", "Açığa çıkan ısı, yanan madde miktarıyla doğru orantılıdır: $Q = n \\cdot |\\Delta H|$.", ["\\delta h", "ısı"]),
    ("yanma_kutle", "kural", "kütleden tepkime ısısı", "Kütlesi verilen maddenin tepkime ısısı, önce mol sayısı bulunarak hesaplanır: $Q = \\frac{m}{M_A} \\cdot |\\Delta H|$.", "Molar yanma ısısı 1 mol madde için verilir.", ["\\frac{m}{M_A}", "ısı"]),
    ("enerji_diyagrami", "kural", "potansiyel enerji diyagramı", "Potansiyel enerji diyagramında $\\Delta H$ ürünlerin enerjisinden girenlerin enerjisi çıkarılarak, ileri aktifleşme enerjisi eşik enerjisinden girenlerin enerjisi çıkarılarak bulunur.", "Katalizör aktifleşme enerjisini düşürür; $\\Delta H$'yi değiştirmez.", ["aktifleşme", "potansiyel"]),
    ("hess", "yasa", "Hess yasası", "Bir tepkimenin entalpi değişimi, tepkime tek basamakta ya da birçok basamakta gerçekleşse de aynıdır; basamakların entalpileri toplanır.", "Tepkime ters çevrilirse $\\Delta H$ işaret değiştirir, katsayılarla çarpılırsa $\\Delta H$ da aynı sayıyla çarpılır.", ["hess", "\\delta h"]),
    ("bag_enerjisi", "kural", "bağ enerjileriyle entalpi", "Bağ enerjileri kullanılarak tepkime entalpisi $\\Delta H = \\sum E_{kırılan} - \\sum E_{oluşan}$ bağıntısıyla hesaplanır.", "Bağ kırmak enerji gerektirir; bağ oluşumunda enerji açığa çıkar.", ["kırılan", "oluşan"]),
    ("tepkime_hizi", "tanım", "tepkime hızı", "Tepkime hızı, birim zamanda girenlerin derişimindeki azalma ya da ürünlerin derişimindeki artıştır: $r = \\frac{\\Delta [X]}{\\Delta t}$.", "Sıcaklık, derişim, temas yüzeyi ve katalizör tepkime hızını etkiler.", ["\\frac{\\delta [x]}{\\delta t}", "hız"]),
    ("hiz_denklemi", "kural", "hız denklemi", "Tek basamaklı bir tepkimede hız, girenlerin derişimlerinin katsayıları kadar kuvvetiyle orantılıdır; $2A \\rightarrow ürün$ için $r = k[A]^2$ olur.", "Hız sabiti $k$ sıcaklığa bağlıdır; derişime bağlı değildir.", ["k \\cdot [a]", "hız sabiti"]),
    ("hiz_grafigi", "kural", "derişim-zaman grafiği", "Derişim-zaman grafiğinde belirli bir aralıktaki derişim değişiminin süreye oranı ortalama tepkime hızını verir.", "Girenlerin derişimi azalırken ürünlerinki artar.", ["derişim", "ortalama"]),
    ("denge_sabiti", "tanım", "derişime bağlı denge sabiti", "$aA + bB \\rightleftharpoons cC$ dengesi için $K_c = \\frac{[C]^c}{[A]^a [B]^b}$ olur. Saf katı ve sıvılar ifadeye yazılmaz.", "Denge sabiti yalnızca sıcaklıkla değişir.", ["k_c", "denge"]),
    ("denge_kare", "kural", "katsayılı denge ifadesi", "Denge ifadesinde her derişim, denkleştirilmiş tepkimedeki katsayısı kadar kuvvete yükseltilir; $2X \\rightleftharpoons Y$ için $K_c = \\frac{[Y]}{[X]^2}$.", "Tepkime ters çevrilirse yeni denge sabiti eskisinin tersi olur.", ["[x]^{2}", "k_c"]),
    ("ph_hesap", "tanım", "pH ve pOH", "$pH = -\\log[H^+]$ ve $pOH = -\\log[OH^-]$ olarak tanımlanır; 25 °C'de $pH + pOH = 14$'tür.", "25 °C'de pH < 7 asidik, pH = 7 nötr, pH > 7 bazik çözeltidir.", ["ph", "log"]),
    ("titrasyon", "kural", "nötrleşme ve titrasyon", "Kuvvetli asit ile kuvvetli bazın tam nötrleşmesinde asitten gelen $H^+$ mol sayısı bazdan gelen $OH^-$ mol sayısına eşittir; tek değerlikliler için $M_a V_a = M_b V_b$.", "Dönüm noktası indikatörün renk değiştirmesiyle belirlenir.", ["M_a V_a", "titr"]),
    ("elektroliz_yuk", "kural", "Faraday sabiti", "Bir mol elektronun yükü yaklaşık 96500 C'dir. Devreden geçen elektron miktarı $n_{e^-} = \\frac{I \\cdot t}{96500}$ bağıntısıyla bulunur.", "Yük miktarı akım ile sürenin çarpımıdır: $Q = I \\cdot t$.", ["96500", "elektron"]),
    ("bakir_kaplama", "kural", "elektrolizde biriken kütle", "Elektrolizde katotta biriken metalin mol sayısı, geçen elektron mol sayısının iyon yüküne bölümüdür; $Cu^{2+}$ için $n_{Cu} = \\frac{n_{e^-}}{2}$.", "Katotta indirgenme, anotta yükseltgenme gerçekleşir.", ["cu^{2+}", "katot"]),
]


def bilgi_havuzu(aile: str) -> list[str]:
    return BILGI_HAVUZU.get(aile, [aile])
