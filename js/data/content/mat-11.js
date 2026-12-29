/* =========================================================
   11. Sınıf Temel Matematik — konu anlatım notları
   Kaynak: kullanıcının verdiği "11. Sınıf Temel Matematik Konu Anlatım Notları" (5 tema).
   Kaynak notlar kısa olduğu için her tema ders kitabı düzeyinde genişletildi (çözümlü örnekler, tablolar). Dörtgen tablosuna deltoit, benzerlik ünitesine özel dik üçgenler, olasılık ünitesine olay işlemleri eklendi.
   Üretici: tools/gen9/ (bu dosyayı elle değil, üreticiden düzenleyin).

   Biçim (curriculum-data.js ile aynı):
     ünite   { id, name, outcomes: [...] }
     kazanım { id, code, title, content: { anlatim, ornekler, ozet } }
   ========================================================= */
App.data.content = App.data.content || {};
App.data.content["11/matematik"] = [
 {
  "id": "u1",
  "name": {
   "tr": "1. Tema: Nicelikler ve Değişimler",
   "en": "Theme 1: Quantities and Change"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "1.1",
    "title": {
     "tr": "Doğru orantılı değişimler ve doğrusal fonksiyonlar",
     "en": "Direct proportion and linear functions"
    },
    "content": {
     "anlatim": "# Doğru Orantı\n\nİki nicelik **doğru orantılı** ise biri kaç katına çıkarsa diğeri de o kadar katına çıkar; oranları sabittir:\n$$\\frac{y}{x} = a \\quad\\Rightarrow\\quad y = ax$$\nGrafik **orijinden geçen** bir doğrudur. Örnek: yol $=$ hız $\\times$ zaman (sabit hızda), toplam fiyat $=$ birim fiyat $\\times$ miktar.\n\n# Doğrusal Fonksiyon\n\n$$f(x) = ax + b$$\n- $a$: **eğim** (değişim oranı) $= \\dfrac{\\Delta y}{\\Delta x} = \\dfrac{y_2 - y_1}{x_2 - x_1}$\n- $b$: **y-eksenini kestiği nokta** (başlangıç değeri)\n- $a > 0$ → **artan**, $a < 0$ → **azalan**, $a = 0$ → **sabit** fonksiyon.\n- $b \\neq 0$ ise ilişki doğrusal ama **doğru orantı değildir**.\n\n# İki Noktası Bilinen Doğru\n\n$(x_1, y_1)$ ve $(x_2, y_2)$'den geçen doğru: önce eğim $a$ bulunur, sonra $y - y_1 = a(x - x_1)$.\n\n**Modelleme:** Bir taksi açılışta $30$ TL, kilometre başına $15$ TL alıyorsa ücret $f(x) = 15x + 30$.",
     "ornekler": [
      {
       "soru": "Bir su deposunda $200$ L su var ve her dakika $8$ L su boşaltılıyor. Kalan suyu veren fonksiyonu yazınız; depo kaç dakikada boşalır?",
       "cozum": "$f(t) = 200 - 8t$ (eğim $-8$, azalan). $200 - 8t = 0 \\Rightarrow t = 25$ dakika."
      },
      {
       "soru": "$(2, 7)$ ve $(5, 16)$ noktalarından geçen doğrusal fonksiyonu bulunuz.",
       "cozum": "$a = \\frac{16-7}{5-2} = 3$. $y - 7 = 3(x - 2) \\Rightarrow f(x) = 3x + 1$."
      }
     ],
     "ozet": [
      "Doğru orantı: $y=ax$, grafik orijinden geçer.",
      "Doğrusal fonksiyon $f(x)=ax+b$; $a$ eğim, $b$ başlangıç değeri.",
      "Eğim $=\\Delta y/\\Delta x$."
     ]
    }
   },
   {
    "id": "k2",
    "code": "1.2",
    "title": {
     "tr": "Ters orantılı değişimler ve rasyonel fonksiyonlar",
     "en": "Inverse proportion and rational functions"
    },
    "content": {
     "anlatim": "# Ters Orantı\n\nBiri kaç katına çıkarsa diğeri o kadar katına **iner**; **çarpımları sabittir**:\n$$x \\cdot y = k \\quad\\Rightarrow\\quad y = \\frac{k}{x} \\quad (k \\neq 0)$$\n\n**Örnekler:**\n- Sabit yolda **hız ve zaman** ($v \\cdot t = \\text{yol}$)\n- Bir işi bitiren **işçi sayısı ve süre**\n- Sabit sıcaklıkta gazın **basıncı ve hacmi** (Boyle yasası: $P\\cdot V = k$)\n- Sabit bütçede **birim fiyat ve alınan miktar**\n\n# $f(x) = \\dfrac{k}{x}$ Fonksiyonunun Özellikleri\n\n- $x = 0$'da **tanımsızdır**; tanım kümesi $\\mathbb{R}\\setminus\\{0\\}$.\n- Grafik **hiperboldür**; eksenlere yaklaşır ama onları kesmez (eksenler **asimptot**).\n- $k > 0$ ise kollar **I. ve III. bölgede**, $k < 0$ ise **II. ve IV. bölgede**.\n- $k > 0$ iken pozitif $x$ değerlerinde fonksiyon **azalandır**.\n\n**Genel rasyonel fonksiyon:** $f(x) = \\dfrac{p(x)}{q(x)}$; paydayı sıfır yapan değerlerde tanımsızdır.",
     "ornekler": [
      {
       "soru": "6 işçi bir işi 10 günde bitiriyor. Aynı hızda çalışan 15 işçi işi kaç günde bitirir?",
       "cozum": "İşçi sayısı ve süre ters orantılı: $6\\cdot10 = 15\\cdot t \\Rightarrow t = 4$ gün."
      },
      {
       "soru": "$f(x) = \\frac{12}{x}$ için $f(3)$ ve $f(-4)$ değerlerini bulunuz; grafik hangi bölgelerdedir?",
       "cozum": "$f(3) = 4$, $f(-4) = -3$. $k = 12 > 0$ olduğundan grafik **I. ve III.** bölgelerdedir."
      }
     ],
     "ozet": [
      "Ters orantı: $xy=k$, $y=k/x$.",
      "Grafik hiperbol; $x=0$'da tanımsız.",
      "Örnekler: hız–zaman, işçi–gün, Boyle yasası."
     ]
    }
   },
   {
    "id": "k3",
    "code": "1.3",
    "title": {
     "tr": "Doğrusal ve rasyonel denklem–eşitsizlik problemleri",
     "en": "Problems with linear and rational equations and inequalities"
    },
    "content": {
     "anlatim": "# Modelleme Adımları\n\n1. **Bilinmeyeni** belirle ve harfle göster.\n2. Verilenleri kullanarak **denklem ya da eşitsizlik** kur.\n3. **Çöz.**\n4. Sonucu **gerçek duruma uygunluk** açısından kontrol et (negatif süre, kesirli kişi sayısı olamaz).\n\n# Problem Türleri\n\n| Tür | Temel ilişki |\n|---|---|\n| **Maliyet–kâr** | Gelir $=$ fiyat $\\times$ adet; kâr $=$ gelir $-$ maliyet |\n| **Hareket** | yol $=$ hız $\\times$ zaman |\n| **İş** | Bir işi $a$ günde bitiren kişi 1 günde işin $\\frac1a$'ini yapar; birlikte: $\\frac1a + \\frac1b = \\frac1t$ |\n| **Karışım** | Saf madde $=$ yüzde $\\times$ toplam miktar |\n\n# Doğrusal Eşitsizlikler\n\nÇözümde negatif bir sayıyla çarpar ya da bölersen **eşitsizlik yön değiştirir**.\n\n**Örnek:** Bir firma ürün başına $40$ TL maliyetle üretip $65$ TL'ye satıyor; sabit gideri $5000$ TL. Kâr etmek için en az kaç ürün satılmalı?\n$$65x - (40x + 5000) > 0 \\Rightarrow 25x > 5000 \\Rightarrow x > 200$$\nEn az **201** ürün.",
     "ornekler": [
      {
       "soru": "Bir musluk havuzu 6 saatte, ikinci musluk 3 saatte dolduruyor. İkisi birlikte kaç saatte doldurur?",
       "cozum": "$\\frac16 + \\frac13 = \\frac16 + \\frac26 = \\frac36 = \\frac12$ → birlikte **2 saatte** doldururlar."
      },
      {
       "soru": "$\\frac{x+2}{x-1} = 3$ denklemini çözünüz.",
       "cozum": "$x \\neq 1$. $x + 2 = 3x - 3 \\Rightarrow 2x = 5 \\Rightarrow x = \\frac52$."
      }
     ],
     "ozet": [
      "Bilinmeyen → denklem → çözüm → gerçekliğe uygunluk.",
      "İş problemi: $\\frac1a+\\frac1b=\\frac1t$.",
      "Negatifle çarpınca eşitsizlik yön değiştirir."
     ]
    }
   },
   {
    "id": "k4",
    "code": "1.4",
    "title": {
     "tr": "Doğrunun analitik incelemesi",
     "en": "Analytic study of the line"
    },
    "content": {
     "anlatim": "# Eğim ve Doğru Denklemi\n\n- İki nokta arası eğim: $m = \\dfrac{y_2 - y_1}{x_2 - x_1}$ · Eğim açısı $\\alpha$ ise $m = \\tan\\alpha$.\n- **Eğimi m, $(x_1, y_1)$'den geçen doğru:** $y - y_1 = m(x - x_1)$\n- **Genel denklem:** $ax + by + c = 0$ → eğim $m = -\\dfrac{a}{b}$\n- **Eksenleri kestiği noktalar** $(p, 0)$ ve $(0, q)$ ise: $\\dfrac{x}{p} + \\dfrac{y}{q} = 1$\n\n# İki Doğrunun Durumu\n\n| Durum | Koşul |\n|---|---|\n| **Paralel** | Eğimler eşit: $m_1 = m_2$ |\n| **Dik** | $m_1 \\cdot m_2 = -1$ |\n| **Çakışık** | Denklemler orantılı: $\\dfrac{a_1}{a_2} = \\dfrac{b_1}{b_2} = \\dfrac{c_1}{c_2}$ |\n| **Kesişen** | $m_1 \\neq m_2$ (ortak çözüm kesişim noktasıdır) |\n\n# Uzaklıklar\n\n- İki nokta arası: $|AB| = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$\n- Orta nokta: $\\left(\\dfrac{x_1 + x_2}{2}, \\dfrac{y_1 + y_2}{2}\\right)$\n- **Noktanın doğruya uzaklığı:** $d = \\dfrac{|ax_0 + by_0 + c|}{\\sqrt{a^2 + b^2}}$\n- Paralel iki doğru arası: $d = \\dfrac{|c_1 - c_2|}{\\sqrt{a^2 + b^2}}$",
     "ornekler": [
      {
       "soru": "$A(1, 2)$ noktasından geçen ve $2x - y + 5 = 0$ doğrusuna dik olan doğrunun denklemini bulunuz.",
       "cozum": "Verilen doğrunun eğimi $2$; dik doğrunun eğimi $-\\frac12$. $y - 2 = -\\frac12(x - 1) \\Rightarrow x + 2y - 5 = 0$."
      },
      {
       "soru": "$(3, 4)$ noktasının $3x + 4y - 5 = 0$ doğrusuna uzaklığı kaçtır?",
       "cozum": "$d = \\frac{|9 + 16 - 5|}{\\sqrt{9 + 16}} = \\frac{20}{5} = 4$."
      }
     ],
     "ozet": [
      "Eğim $m = \\Delta y/\\Delta x = \\tan\\alpha$.",
      "Paralel: $m_1 = m_2$; dik: $m_1m_2 = -1$.",
      "Nokta–doğru uzaklığı $|ax_0+by_0+c|/\\sqrt{a^2+b^2}$."
     ]
    }
   }
  ]
 },
 {
  "id": "u2",
  "name": {
   "tr": "2. Tema: Geometrik Şekiller — Dörtgenler",
   "en": "Theme 2: Geometric Shapes — Quadrilaterals"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "2.1",
    "title": {
     "tr": "Dörtgenler ve özel dörtgenlerin özellikleri",
     "en": "Quadrilaterals and their properties"
    },
    "content": {
     "anlatim": "# Dörtgen\n\nDört kenarlı çokgen. **İç açıları toplamı $360°$**, dış açıları toplamı $360°$. Bir dörtgenin **2 köşegeni** vardır.\n\n| Dörtgen | Kenarlar | Açılar | Köşegenler | Alan |\n|---|---|---|---|---|\n| **Yamuk** | **Yalnız bir çift** kenar paralel | Paralel kenarlara komşu açılar toplamı $180°$ | — | $\\dfrac{(a+c)}{2}\\cdot h$ |\n| **İkizkenar yamuk** | Paralel olmayan kenarlar eşit | Taban açıları eşit | **Eşit** | $\\dfrac{(a+c)}{2}\\cdot h$ |\n| **Paralelkenar** | Karşılıklı kenarlar **paralel ve eşit** | Karşılıklı açılar eşit, komşu açılar toplamı $180°$ | Birbirini **ortalar** | taban $\\times$ yükseklik |\n| **Dikdörtgen** | Karşılıklı kenarlar eşit | Hepsi $90°$ | **Eşit** ve birbirini ortalar | $a \\cdot b$ |\n| **Eşkenar dörtgen** | **Tüm kenarlar eşit** | Karşılıklı açılar eşit | Birbirini **dik** ortalar, açıortaydır | $\\dfrac{e \\cdot f}{2}$ |\n| **Kare** | Tüm kenarlar eşit | Hepsi $90°$ | Eşit, dik, birbirini ortalar | $a^2 = \\dfrac{e^2}{2}$ |\n| **Deltoid** | İki çift **komşu** kenar eşit | Eşit kenarlar arasındaki açılar dışındaki açılar eşit | **Dik**; biri diğerini ortalar | $\\dfrac{e \\cdot f}{2}$ |\n\n> Hiyerarşi: Kare hem dikdörtgen hem eşkenar dörtgendir; dikdörtgen ve eşkenar dörtgen birer paralelkenardır.\n\n**Yamukta orta taban:** $\\dfrac{a + c}{2}$. **Dikdörtgende köşegen:** $\\sqrt{a^2 + b^2}$.",
     "ornekler": [
      {
       "soru": "Köşegen uzunlukları $10$ cm ve $24$ cm olan eşkenar dörtgenin alanı ve bir kenar uzunluğu nedir?",
       "cozum": "Alan $= \\frac{10\\cdot24}{2} = 120$ cm². Köşegenler birbirini dik ortaladığından kenar $= \\sqrt{5^2 + 12^2} = 13$ cm."
      },
      {
       "soru": "Tabanları $8$ ve $14$ cm, yüksekliği $5$ cm olan yamuğun alanı nedir?",
       "cozum": "$A = \\frac{8+14}{2}\\cdot5 = 55$ cm²."
      }
     ],
     "ozet": [
      "Dörtgende iç açılar toplamı $360°$.",
      "Paralelkenarda köşegenler ortalar; dikdörtgende eşit; eşkenar dörtgende dik.",
      "Alanlar: yamuk $\\frac{a+c}2h$, eşkenar dörtgen $\\frac{ef}2$."
     ]
    }
   },
   {
    "id": "k2",
    "code": "2.2",
    "title": {
     "tr": "Çokgenler: açılar, köşegenler ve alanlar",
     "en": "Polygons: angles, diagonals and areas"
    },
    "content": {
     "anlatim": "# Çokgenlerde Açılar ($n$ kenarlı dışbükey çokgen)\n\n- **İç açılar toplamı:** $(n - 2)\\cdot180^\\circ$\n- **Dış açılar toplamı:** her zaman $360^\\circ$\n- **Düzgün çokgende** bir iç açı: $\\dfrac{(n-2)\\cdot180^\\circ}{n}$, bir dış açı: $\\dfrac{360^\\circ}{n}$\n- **Köşegen sayısı:** $\\dfrac{n(n-3)}{2}$; bir köşeden çizilen köşegen sayısı $n - 3$\n\n| Çokgen | $n$ | İç açılar toplamı | Düzgünse bir iç açı |\n|---|---|---|---|\n| Üçgen | 3 | $180^\\circ$ | $60^\\circ$ |\n| Dörtgen | 4 | $360^\\circ$ | $90^\\circ$ |\n| Beşgen | 5 | $540^\\circ$ | $108^\\circ$ |\n| Altıgen | 6 | $720^\\circ$ | $120^\\circ$ |\n| Sekizgen | 8 | $1080^\\circ$ | $135^\\circ$ |\n\n# Alanlar\n\n- **Düzgün altıgen** (kenar $a$): 6 eşkenar üçgen → $A = 6\\cdot\\dfrac{a^2\\sqrt3}{4} = \\dfrac{3a^2\\sqrt3}{2}$\n- **Yamuk:** $A = \\dfrac{(a + c)\\cdot h}{2}$ · **Paralelkenar:** $A = a\\cdot h$\n- **Eşkenar dörtgen / deltoid:** $A = \\dfrac{e \\cdot f}{2}$ (köşegenler dik)\n- Herhangi bir dörtgen (köşegenler $e, f$, aradaki açı $\\theta$): $A = \\dfrac{e f \\sin\\theta}{2}$",
     "ornekler": [
      {
       "soru": "Bir iç açısı $140^\\circ$ olan düzgün çokgen kaç kenarlıdır?",
       "cozum": "Bir dış açı $180^\\circ - 140^\\circ = 40^\\circ$; $n = 360/40 = 9$ kenar."
      },
      {
       "soru": "Kenarı $4$ cm olan düzgün altıgenin alanı kaç cm²'dir?",
       "cozum": "$A = \\frac{3\\cdot16\\sqrt3}{2} = 24\\sqrt3$ cm²."
      }
     ],
     "ozet": [
      "İç açılar toplamı $(n-2)180^\\circ$; dış açılar toplamı $360^\\circ$.",
      "Köşegen sayısı $n(n-3)/2$.",
      "Düzgün altıgen = 6 eşkenar üçgen."
     ]
    }
   }
  ]
 },
 {
  "id": "u3",
  "name": {
   "tr": "3. Tema: Üçgenler ve Benzerlik",
   "en": "Theme 3: Triangles and Similarity"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "3.1",
    "title": {
     "tr": "Üçgen eşitsizliği, açı–kenar ilişkisi ve Pisagor",
     "en": "Triangle inequality, angle–side relation, Pythagoras"
    },
    "content": {
     "anlatim": "# Üçgen Eşitsizliği\n\nKenarları $a, b, c$ olan bir üçgen için:\n$$|b - c| < a < b + c$$\nBir kenar, diğer ikisinin **farkından büyük, toplamından küçük** olmalıdır.\n\n# Açı–Kenar İlişkisi\n\nBüyük açı karşısında **büyük kenar**, küçük açı karşısında **küçük kenar** bulunur. İç açıların toplamı $180°$; bir dış açı kendisine komşu olmayan iki iç açının toplamına eşittir.\n\n# Pisagor Bağıntısı\n\nDik üçgende:\n$$a^2 + b^2 = c^2 \\quad (c: \\text{hipotenüs})$$\n**Pisagor üçlüleri:** $(3,4,5)$, $(5,12,13)$, $(8,15,17)$, $(7,24,25)$ ve katları.\n\n**Özel dik üçgenler:**\n- $30°$–$60°$–$90°$: kenarlar $1 : \\sqrt3 : 2$\n- $45°$–$45°$–$90°$: kenarlar $1 : 1 : \\sqrt2$",
     "ornekler": [
      {
       "soru": "Kenarları $5$ ve $9$ cm olan bir üçgenin üçüncü kenarı tam sayı ise kaç farklı değer alabilir?",
       "cozum": "$9 - 5 < x < 9 + 5 \\Rightarrow 4 < x < 14$ → $x \\in \\{5, 6, \\ldots, 13\\}$: **9** değer."
      }
     ],
     "ozet": [
      "$|b-c|<a<b+c$.",
      "Büyük açı karşısında büyük kenar.",
      "Pisagor $a^2+b^2=c^2$; 3-4-5, 5-12-13."
     ]
    }
   },
   {
    "id": "k2",
    "code": "3.2",
    "title": {
     "tr": "Benzer üçgenler ve Thales teoremi",
     "en": "Similar triangles and Thales' theorem"
    },
    "content": {
     "anlatim": "# Benzerlik\n\nKarşılıklı açıları eşit, karşılıklı kenarları **orantılı** üçgenler benzerdir. Benzerlik oranı $k$:\n$$\\frac{a'}{a} = \\frac{b'}{b} = \\frac{c'}{c} = k$$\n\n**Benzerlik kuralları:**\n- **AA:** İki açı eşit\n- **KAK (SAS):** İki kenar orantılı ve aralarındaki açı eşit\n- **KKK (SSS):** Üç kenar orantılı\n\n**Oranlar:** Çevreler oranı $= k$, **alanlar oranı $= k^2$**, (hacimler oranı $= k^3$). Yükseklik, kenarortay ve açıortay uzunlukları da $k$ oranındadır.\n\n# Thales (Temel Orantı) Teoremi\n\nBir üçgende bir kenara **paralel** çizilen doğru, diğer iki kenarı **orantılı** parçalara ayırır:\n$$DE \\parallel BC \\Rightarrow \\frac{AD}{DB} = \\frac{AE}{EC} \\quad\\text{ve}\\quad \\frac{AD}{AB} = \\frac{AE}{AC} = \\frac{DE}{BC}$$\n\n**Uygulama:** Bir ağacın gölgesi $12$ m, aynı anda $1{,}5$ m'lik çubuğun gölgesi $2$ m ise ağacın boyu: $\\dfrac{h}{12} = \\dfrac{1{,}5}{2} \\Rightarrow h = 9$ m.",
     "ornekler": [
      {
       "soru": "Benzerlik oranı $\\frac{2}{3}$ olan iki üçgenden küçüğünün alanı $20$ cm² ise büyüğünün alanı nedir?",
       "cozum": "Alanlar oranı $k^2 = \\frac{4}{9}$. $\\frac{20}{A} = \\frac{4}{9} \\Rightarrow A = 45$ cm²."
      }
     ],
     "ozet": [
      "Benzerlik: AA, KAK, KKK.",
      "Alan oranı $k^2$.",
      "Thales: paralel doğru kenarları orantılı böler."
     ]
    }
   },
   {
    "id": "k3",
    "code": "3.3",
    "title": {
     "tr": "Üçgende açıortay, kenarortay ve alan oranları",
     "en": "Angle bisectors, medians and area ratios in a triangle"
    },
    "content": {
     "anlatim": "# Açıortay Teoremi\n\n$A$ açısının iç açıortayı $[BC]$'yi $D$'de kesiyorsa:\n$$\\frac{|BD|}{|DC|} = \\frac{|AB|}{|AC|}$$\n- İç açıortaylar **iç teğet çemberin merkezinde** kesişir (kenarlara eşit uzaklık).\n\n# Kenarortay\n\n- Kenarortaylar **ağırlık merkezinde (G)** kesişir; $G$ her kenarortayı köşeden itibaren **2 : 1** oranında böler.\n- **Kenarortay uzunluğu:** $V_a^2 = \\dfrac{2(b^2 + c^2) - a^2}{4}$\n- Dik üçgende **hipotenüse ait kenarortay** hipotenüsün yarısıdır.\n- Üç kenarortay üçgeni **alanları eşit 6** üçgene böler.\n\n# Alan Oranları\n\n- **Yükseklikleri ortak** üçgenlerin alanları **tabanlarıyla** orantılıdır.\n- Kenarortay üçgeni **iki eşit alanlı** üçgene böler.\n- **Benzer** üçgenlerde benzerlik oranı $k$ ise alanlar oranı $k^2$'dir.\n- **Sinüslü alan:** $A = \\dfrac12\\, b\\, c \\sin A$",
     "ornekler": [
      {
       "soru": "$ABC$ üçgeninde $|AB| = 6$, $|AC| = 9$, $|BC| = 10$. $A$'nın açıortayı $[BC]$'yi $D$'de kesiyor. $|BD|$ kaçtır?",
       "cozum": "$\\frac{|BD|}{|DC|} = \\frac{6}{9} = \\frac23$; $|BD| = 10\\cdot\\frac25 = 4$."
      },
      {
       "soru": "Alanı $60$ cm² olan üçgende ağırlık merkezi $G$'dir. $GBC$ üçgeninin alanı nedir?",
       "cozum": "Kenarortaylar üçgeni 6 eşit parçaya böler; $GBC$ bunlardan **2** tanesidir: $60\\cdot\\frac{2}{6} = 20$ cm²."
      }
     ],
     "ozet": [
      "Açıortay karşı kenarı komşu kenarlar oranında böler.",
      "Ağırlık merkezi kenarortayı 2:1 böler; 6 eşit alan.",
      "Benzerlik oranı $k$ → alan oranı $k^2$."
     ]
    }
   }
  ]
 },
 {
  "id": "u4",
  "name": {
   "tr": "4. Tema: Veri, Sayma ve Olasılık",
   "en": "Theme 4: Data, Counting and Probability"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "4.1",
    "title": {
     "tr": "Sayma: temel ilke, permütasyon, kombinasyon",
     "en": "Counting: fundamental principle, permutations, combinations"
    },
    "content": {
     "anlatim": "# Toplama ve Çarpma İlkesi\n\n- **Toplama ilkesi:** Ayrık seçenekler (\"ya … ya …\") → sayılar **toplanır**.\n- **Çarpma ilkesi:** Art arda yapılan seçimler (\"… ve …\") → sayılar **çarpılır**.\n\n# Faktöriyel\n\n$$n! = n\\cdot(n-1)\\cdots2\\cdot1 \\qquad 0! = 1$$\n\n# Permütasyon (Sıralama — sıra önemli)\n\n$$P(n, r) = \\frac{n!}{(n-r)!}$$\n$n$ farklı nesnenin tümünün dizilişi: $n!$. Tekrarlı nesneler: $\\dfrac{n!}{n_1!\\,n_2!\\cdots}$.\n\n# Kombinasyon (Seçme — sıra önemsiz)\n\n$$C(n, r) = \\binom{n}{r} = \\frac{n!}{r!\\,(n-r)!}$$\nÖzellikler: $\\binom{n}{0} = \\binom{n}{n} = 1$, $\\binom{n}{r} = \\binom{n}{n-r}$.\n\n> **Sıra önemli mi?** Başkan–yardımcı seçmek → permütasyon; 3 kişilik komisyon seçmek → kombinasyon.",
     "ornekler": [
      {
       "soru": "8 kişilik bir sınıftan bir başkan ve bir başkan yardımcısı kaç farklı şekilde seçilir? 3 kişilik bir ekip kaç farklı şekilde seçilir?",
       "cozum": "Başkan–yardımcı (sıra önemli): $P(8,2) = 8\\cdot7 = 56$. Ekip (sıra önemsiz): $\\binom83 = \\frac{8\\cdot7\\cdot6}{3\\cdot2\\cdot1} = 56$."
      },
      {
       "soru": "KALEM kelimesinin harfleriyle anlamlı ya da anlamsız kaç farklı 5 harfli kelime yazılır? ANANAS için?",
       "cozum": "KALEM: 5 farklı harf → $5! = 120$. ANANAS: A üç, N iki tekrar → $\\frac{6!}{3!\\,2!} = 60$."
      }
     ],
     "ozet": [
      "Ya-ya → topla; ve → çarp.",
      "Permütasyon $\\frac{n!}{(n-r)!}$ sıra önemli.",
      "Kombinasyon $\\frac{n!}{r!(n-r)!}$ sıra önemsiz."
     ]
    }
   },
   {
    "id": "k2",
    "code": "4.2",
    "title": {
     "tr": "Olasılık ve veri analizi",
     "en": "Probability and data analysis"
    },
    "content": {
     "anlatim": "# Olasılık\n\n**Örnek uzay** $E$: Tüm olası sonuçlar. **Olay** $A$: Örnek uzayın alt kümesi.\n$$P(A) = \\frac{s(A)}{s(E)} \\qquad 0 \\le P(A) \\le 1$$\n- $P(E) = 1$ (kesin olay), $P(\\varnothing) = 0$ (imkânsız olay).\n- **Tümleyen:** $P(A') = 1 - P(A)$.\n- **Birleşim:** $P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$; **ayrık** olaylarda $P(A\\cap B) = 0$.\n- **Bağımsız** olaylar: $P(A \\cap B) = P(A)\\cdot P(B)$.\n\n# Veri Analizi\n\n| Ölçü | Tanım |\n|---|---|\n| **Aritmetik ortalama** | Değerler toplamı ÷ değer sayısı |\n| **Medyan (ortanca)** | Sıralı verinin ortasındaki değer (çift sayıda veride ortadaki iki değerin ortalaması) |\n| **Mod (tepe değer)** | En sık tekrar eden değer |\n| **Açıklık** | En büyük − en küçük |\n| **Standart sapma** | Verilerin ortalamaya göre yayılımı; küçükse veriler **ortalamaya yakın** |\n\n$$s = \\sqrt{\\frac{\\sum (x_i - \\bar{x})^2}{n - 1}}$$\n\n> **Uç değerler** ortalamayı çok etkiler, medyanı az etkiler.",
     "ornekler": [
      {
       "soru": "İki zar atılıyor. Toplamın 7 olma olasılığı nedir?",
       "cozum": "Örnek uzay $36$. Toplamı 7 olanlar: (1,6),(2,5),(3,4),(4,3),(5,2),(6,1) → $6$. $P = \\frac{6}{36} = \\frac16$."
      },
      {
       "soru": "$3, 5, 5, 7, 20$ verisinin ortalaması, medyanı ve modu nedir?",
       "cozum": "Ortalama $\\frac{40}{5} = 8$; medyan $5$; mod $5$. Uç değer $20$ ortalamayı yukarı çekmiştir."
      }
     ],
     "ozet": [
      "$P(A)=s(A)/s(E)$; $P(A')=1-P(A)$.",
      "Bağımsız olaylarda $P(A\\cap B)=P(A)P(B)$.",
      "Ortalama, medyan, mod; standart sapma yayılımı ölçer."
     ]
    }
   },
   {
    "id": "k3",
    "code": "4.3",
    "title": {
     "tr": "Koşullu olasılık ve bağımsız olaylar",
     "en": "Conditional probability and independent events"
    },
    "content": {
     "anlatim": "# Koşullu Olasılık\n\n$B$ olayının gerçekleştiği bilindiğinde $A$'nın olasılığı:\n$$P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)}, \\quad P(B) > 0$$\n**Çarpma kuralı:** $P(A \\cap B) = P(B)\\cdot P(A \\mid B)$\n\n# Bağımsız Olaylar\n\n$A$'nın gerçekleşmesi $B$'yi etkilemiyorsa:\n$$P(A \\cap B) = P(A)\\cdot P(B) \\quad\\Leftrightarrow\\quad P(A \\mid B) = P(A)$$\n- İadeli çekiliş, zar ve para atışları **bağımsızdır**.\n- İadesiz çekilişte olaylar **bağımlıdır**.\n- **Ayrık** olaylar ($A \\cap B = \\emptyset$) olasılıkları pozitifse bağımsız **olamaz**.\n\n# İki Yönlü Tablo\n\n| | Gözlüklü | Gözlüksüz | Toplam |\n|---|---|---|---|\n| Kız | 6 | 14 | 20 |\n| Erkek | 4 | 16 | 20 |\n| Toplam | 10 | 30 | 40 |\n\n$P(\\text{Gözlüklü} \\mid \\text{Kız}) = \\dfrac{6}{20} = 0{,}3$ — koşul, örnek uzayı **satır/sütuna daraltır**.\n\n# Tümleyen\n\n$P(A') = 1 - P(A)$ · \"En az bir\" sorularında tümleyen kullanılır: $P(\\text{en az bir}) = 1 - P(\\text{hiç})$.",
     "ornekler": [
      {
       "soru": "Bir torbada $4$ kırmızı, $6$ mavi top var. **İadesiz** iki top çekiliyor. İkisinin de kırmızı olma olasılığı nedir?",
       "cozum": "$\\frac{4}{10}\\cdot\\frac{3}{9} = \\frac{12}{90} = \\frac{2}{15}$."
      },
      {
       "soru": "Bir zar 3 kez atılıyor. En az bir kez 6 gelme olasılığı nedir?",
       "cozum": "$1 - \\left(\\frac56\\right)^3 = 1 - \\frac{125}{216} = \\frac{91}{216}$."
      }
     ],
     "ozet": [
      "$P(A\\mid B) = P(A\\cap B)/P(B)$.",
      "Bağımsız: $P(A\\cap B) = P(A)P(B)$.",
      "En az bir: $1 - P(\\text{hiç})$."
     ]
    }
   },
   {
    "id": "k4",
    "code": "4.4",
    "title": {
     "tr": "Binom açılımı ve Pascal üçgeni",
     "en": "Binomial expansion and Pascal's triangle"
    },
    "content": {
     "anlatim": "# Binom Açılımı\n\n$$(a + b)^n = \\sum_{r=0}^{n} \\binom{n}{r} a^{n-r} b^{r}$$\n- Açılımda **$n + 1$ terim** vardır.\n- Her terimde üsler toplamı $n$'dir.\n- **Genel terim** (baştan $r+1$'inci): $T_{r+1} = \\dbinom{n}{r} a^{n-r} b^{r}$\n- **Katsayılar toplamı:** değişkenlere $1$ yazılır → $(1+1)^n = 2^n$\n- **Sabit terim:** değişkenin üssünü sıfır yapan terim.\n\n# Pascal Üçgeni\n\n| $n$ | Katsayılar |\n|---|---|\n| 0 | 1 |\n| 1 | 1 1 |\n| 2 | 1 2 1 |\n| 3 | 1 3 3 1 |\n| 4 | 1 4 6 4 1 |\n| 5 | 1 5 10 10 5 1 |\nHer sayı üstündeki iki sayının toplamıdır: $\\dbinom{n}{r} = \\dbinom{n-1}{r-1} + \\dbinom{n-1}{r}$\n\n# Sık Kullanılanlar\n\n- $(a + b)^2 = a^2 + 2ab + b^2$ · $(a - b)^3 = a^3 - 3a^2b + 3ab^2 - b^3$\n- $\\dbinom{n}{r} = \\dbinom{n}{n-r}$",
     "ornekler": [
      {
       "soru": "$(2x - 1)^5$ açılımında $x^3$'lü terimin katsayısı kaçtır?",
       "cozum": "$T = \\binom{5}{r}(2x)^{5-r}(-1)^r$; $5 - r = 3 \\Rightarrow r = 2$: $\\binom52\\cdot2^3\\cdot(-1)^2 = 10\\cdot8 = 80$."
      },
      {
       "soru": "$\\left(x^2 + \\dfrac{1}{x}\\right)^6$ açılımında sabit terim kaçtır?",
       "cozum": "$T = \\binom6r x^{2(6-r)}x^{-r} = \\binom6r x^{12-3r}$; $12 - 3r = 0 \\Rightarrow r = 4$: $\\binom64 = 15$."
      }
     ],
     "ozet": [
      "$(a+b)^n$ açılımında $n+1$ terim.",
      "Genel terim $\\binom nr a^{n-r}b^r$.",
      "Katsayılar toplamı: değişkenlere 1 yaz."
     ]
    }
   }
  ]
 },
 {
  "id": "u5",
  "name": {
   "tr": "5. Tema: Fonksiyonlar ve Grafikler",
   "en": "Theme 5: Functions and Graphs"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "5.1",
    "title": {
     "tr": "Fonksiyon kavramı, ikinci dereceden fonksiyonlar ve grafik yorumu",
     "en": "Functions, quadratic functions and graph interpretation"
    },
    "content": {
     "anlatim": "# Fonksiyon\n\n$A$ kümesinin **her elemanını** $B$ kümesinin **yalnız bir** elemanına eşleyen bağıntı: $f: A \\to B$.\n- **Tanım kümesi** $A$, **değer kümesi** $B$, **görüntü kümesi** $f(A) \\subseteq B$.\n- **Düşey doğru testi:** Grafiği her düşey doğru en fazla bir noktada kesiyorsa fonksiyondur.\n\n# Fonksiyon Türlerinin Karşılaştırılması\n\n| Tür | Genel biçim | Grafik |\n|---|---|---|\n| Doğrusal | $f(x) = ax + b$ | Doğru |\n| İkinci dereceden | $f(x) = ax^2 + bx + c$ | **Parabol** |\n| Rasyonel (ters orantı) | $f(x) = \\dfrac{k}{x}$ | Hiperbol |\n\n# Parabol $f(x) = ax^2 + bx + c$\n\n- $a > 0$ → kollar **yukarı**, tepe noktası **minimum**; $a < 0$ → kollar **aşağı**, tepe **maksimum**.\n- **Tepe noktası:** $r = -\\dfrac{b}{2a}$, $k = f(r)$. Simetri ekseni $x = r$.\n- **y-kesişimi:** $(0, c)$.\n- **x-kesişimleri (kökler):** $\\Delta = b^2 - 4ac$; $\\Delta > 0$ iki kök, $\\Delta = 0$ tek (çakışık) kök, $\\Delta < 0$ kesişim yok.\n\n# Artanlık–Azalanlık ve Ekstremum\n\n- Bir aralıkta $x$ artarken $f(x)$ artıyorsa **artan**, azalıyorsa **azalan**.\n- Parabolde $a > 0$ ise $x < r$ için azalan, $x > r$ için artan.\n- **Maksimum/minimum problemleri:** Ör. çevresi sabit dikdörtgenin en büyük alanı.",
     "ornekler": [
      {
       "soru": "$f(x) = x^2 - 6x + 5$ parabolünün tepe noktasını, köklerini ve en küçük değerini bulunuz.",
       "cozum": "$r = \\frac{6}{2} = 3$, $f(3) = 9 - 18 + 5 = -4$ → tepe $(3, -4)$, en küçük değer $-4$. Kökler: $x^2 - 6x + 5 = (x-1)(x-5) = 0 \\Rightarrow x = 1, 5$."
      },
      {
       "soru": "Çevresi $40$ m olan dikdörtgen bir bahçenin alanı en fazla kaç m² olur?",
       "cozum": "Kenarlar $x$ ve $20 - x$: $A(x) = x(20-x) = -x^2 + 20x$. Tepe $x = 10$ → $A = 100$ m² (kare)."
      }
     ],
     "ozet": [
      "Fonksiyon: her elemanın tek görüntüsü; düşey doğru testi.",
      "Parabol: $a>0$ yukarı, tepe $r=-b/2a$.",
      "$\\Delta=b^2-4ac$ kök sayısını belirler."
     ]
    }
   },
   {
    "id": "k2",
    "code": "5.2",
    "title": {
     "tr": "Polinomlar: işlemler ve bölme",
     "en": "Polynomials: operations and division"
    },
    "content": {
     "anlatim": "# Tanım\n\n$P(x) = a_nx^n + a_{n-1}x^{n-1} + \\dots + a_1x + a_0$ — üsler **doğal sayı**, katsayılar gerçek sayıdır.\n- **Derece:** en büyük üs ($a_n \\neq 0$) · **Baş katsayı:** $a_n$ · **Sabit terim:** $a_0 = P(0)$\n- **Katsayılar toplamı:** $P(1)$\n- $\\sqrt x$, $\\dfrac1x$, $2^x$ içeren ifadeler polinom **değildir**.\n\n# İşlemler\n\n- Toplama/çıkarma: **benzer terimler** birleştirilir.\n- Çarpma: $\\text{der}(P\\cdot Q) = \\text{der}P + \\text{der}Q$\n- $\\text{der}(P(x)^k) = k\\cdot\\text{der}P$, $\\ \\text{der}(P(Q(x))) = \\text{der}P \\cdot \\text{der}Q$\n\n# Bölme ve Kalan Teoremi\n\n$$P(x) = B(x)\\cdot Q(x) + K(x), \\quad \\text{der}K < \\text{der}B$$\n- **Kalan teoremi:** $P(x)$'in $(x - a)$ ile bölümünden kalan $P(a)$'dır.\n- $(ax + b)$ ile bölümünden kalan $P\\!\\left(-\\dfrac ba\\right)$.\n- **Çarpan teoremi:** $P(a) = 0 \\iff (x - a)$, $P(x)$'in çarpanıdır.\n- **Horner (sentetik bölme)** ile hızlı bölme yapılır.",
     "ornekler": [
      {
       "soru": "$P(x) = x^3 - 2x^2 + kx + 4$ polinomu $(x - 2)$ ile tam bölünüyorsa $k$ kaçtır?",
       "cozum": "$P(2) = 8 - 8 + 2k + 4 = 0 \\Rightarrow k = -2$."
      },
      {
       "soru": "$P(x+1) = x^2 + 3x + 5$ ise $P(x)$'in katsayılar toplamı kaçtır?",
       "cozum": "Katsayılar toplamı $P(1)$; $x + 1 = 1 \\Rightarrow x = 0$: $P(1) = 5$."
      }
     ],
     "ozet": [
      "Kalan teoremi: $(x-a)$'ya bölümden kalan $P(a)$.",
      "$P(1)$ katsayılar toplamı, $P(0)$ sabit terim.",
      "Çarpımda dereceler toplanır."
     ]
    }
   },
   {
    "id": "k3",
    "code": "5.3",
    "title": {
     "tr": "Fonksiyon grafiklerinde dönüşümler",
     "en": "Transformations of function graphs"
    },
    "content": {
     "anlatim": "# Öteleme\n\n| İfade | Grafikteki değişim |\n|---|---|\n| $y = f(x) + k$ | $k$ birim **yukarı** ($k < 0$ ise aşağı) |\n| $y = f(x - h)$ | $h$ birim **sağa** ($h < 0$ ise sola) |\n| $y = f(x + h)$ | $h$ birim **sola** |\n\n> Parantez içindeki değişim **ters yönde** çalışır: $f(x - 3)$ sağa öteler.\n\n# Yansıma\n\n- $y = -f(x)$: **x eksenine** göre yansıma.\n- $y = f(-x)$: **y eksenine** göre yansıma.\n- $y = -f(-x)$: **orijine** göre yansıma.\n\n# Ölçekleme (Germe–Sıkıştırma)\n\n- $y = a\\cdot f(x)$, $a > 1$: düşey **germe**; $0 < a < 1$: düşey **sıkıştırma**.\n- $y = f(bx)$, $b > 1$: yatay **sıkıştırma** (grafik $\\frac1b$ katına daralır).\n\n# Örnek\n\n$y = x^2$ parabolünden $y = (x - 2)^2 + 3$: **2 birim sağa, 3 birim yukarı**; tepe noktası $(2, 3)$.\n\n# Mutlak Değer\n\n$y = |f(x)|$: grafiğin **x ekseninin altında kalan kısmı yukarı** yansıtılır.",
     "ornekler": [
      {
       "soru": "$f(x) = x^2$ grafiği 3 birim sola ve 4 birim aşağı ötelenirse yeni fonksiyon nedir?",
       "cozum": "$g(x) = (x + 3)^2 - 4$; tepe noktası $(-3, -4)$."
      },
      {
       "soru": "$y = f(x)$ grafiği $(2, 5)$ noktasından geçiyorsa $y = -f(x - 1)$ grafiği hangi noktadan geçer?",
       "cozum": "Önce 1 birim sağa: $(3, 5)$; sonra x eksenine göre yansıma: $(3, -5)$."
      }
     ],
     "ozet": [
      "$f(x) + k$ düşey, $f(x - h)$ yatay öteleme (sağa).",
      "$-f(x)$ x eksenine, $f(-x)$ y eksenine göre yansıma.",
      "$|f(x)|$: negatif kısım yukarı katlanır."
     ]
    }
   },
   {
    "id": "k4",
    "code": "5.4",
    "title": {
     "tr": "İkinci dereceden eşitsizlikler ve parabol–doğru ilişkisi",
     "en": "Quadratic inequalities and parabola–line relations"
    },
    "content": {
     "anlatim": "# İşaret Tablosu\n\n$f(x) = ax^2 + bx + c$'nin kökleri $x_1 < x_2$ ise:\n- Köklerin **dışında** $a$ ile **aynı** işaret, **arasında** **ters** işaret.\n\n| $x$ | $-\\infty$ … $x_1$ | $x_1$ … $x_2$ | $x_2$ … $+\\infty$ |\n|---|---|---|---|\n| $a > 0$ | $+$ | $-$ | $+$ |\n\n- $\\Delta < 0$ ise $f(x)$ her yerde $a$'nın işaretindedir: $x^2 + x + 1 > 0$ **her $x$ için** doğrudur.\n- **Her $x$ için $ax^2 + bx + c > 0$** olması: $a > 0$ ve $\\Delta < 0$.\n\n# Parabol ile Doğrunun Durumu\n\n$y = ax^2 + bx + c$ ve $y = mx + n$ eşitlenir → $ax^2 + (b - m)x + (c - n) = 0$\n| $\\Delta$ | Durum |\n|---|---|\n| $> 0$ | İki noktada **keser** |\n| $= 0$ | **Teğet** (bir ortak nokta) |\n| $< 0$ | **Kesişmez** |\n\n# Eşitsizlik Sistemleri\n\nHer eşitsizlik ayrı çözülür, çözüm kümelerinin **kesişimi** alınır. Rasyonel eşitsizliklerde paydanın kökleri **çözüme dahil edilmez**.",
     "ornekler": [
      {
       "soru": "$x^2 - x - 6 \\le 0$ eşitsizliğinin çözüm kümesini bulunuz.",
       "cozum": "Kökler $-2$ ve $3$; $a > 0$ olduğundan kökler arası negatif: $[-2, 3]$."
      },
      {
       "soru": "$y = x^2 + 4$ parabolü ile $y = mx$ doğrusu teğet ise $m$ nedir?",
       "cozum": "$x^2 - mx + 4 = 0$, $\\Delta = m^2 - 16 = 0 \\Rightarrow m = \\pm4$."
      }
     ],
     "ozet": [
      "Kökler arası a'nın tersi, dışı a ile aynı işaret.",
      "Her x için pozitif: $a > 0$, $\\Delta < 0$.",
      "Parabol–doğru: $\\Delta$ ile kesme/teğet/ayrık."
     ]
    }
   }
  ]
 },
 {
  "id": "u6",
  "name": {
   "tr": "6. Tema (Ek): Çember, Daire ve Katı Cisimler",
   "en": "Theme 6 (Extra): Circle, Disc and Solids"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "MAT.11.E1",
    "title": {
     "tr": "Çemberde teğet, daire alanı, yay uzunluğu ve daire dilimi",
     "en": "Tangents, area of a disc, arc length and sectors"
    },
    "content": {
     "anlatim": "# Temel Tanımlar\n\n- **Çember:** Bir merkeze eşit uzaklıktaki noktaların kümesi (yalnızca sınır çizgisi). **Daire:** Çember ile iç bölgesinin birleşimi.\n- **Yarıçap** $r$, **çap** $2r$; çapı gören çevre açı $90°$'dir.\n\n# Çemberde Teğet\n\n- Teğet, değme noktasındaki **yarıçapa diktir**.\n- Dışarıdaki bir noktadan çembere çizilen iki teğet parçasının uzunlukları **eşittir**.\n- Merkezi $O$, dış nokta $P$ ve teğet uzunluğu $t$ ise: $t^2 = |PO|^2 - r^2$ (Pisagor).\n\n# Uzunluk ve Alan\n\n$$\\text{Çevre} = 2\\pi r, \\qquad \\text{Daire alanı} = \\pi r^2$$\nMerkez açısı $\\alpha$ (derece) olan:\n$$\\text{Yay uzunluğu} = 2\\pi r\\cdot\\frac{\\alpha}{360°}, \\qquad \\text{Daire dilimi alanı} = \\pi r^2\\cdot\\frac{\\alpha}{360°} = \\frac{\\text{yay}\\cdot r}{2}$$\n- **Daire halkası** (yarıçaplar $R > r$): $\\pi(R^2 - r^2)$\n- **Daire parçası** (kiriş ile yay arası) = dilim alanı − üçgen alanı\n\n# Çemberin Kuvveti (kesişen kirişler)\n\nİki kiriş bir iç noktada kesişirse parçaların çarpımları eşittir: $|AP|\\cdot|PB| = |CP|\\cdot|PD|$.",
     "ornekler": [
      {
       "soru": "Yarıçapı 6 cm olan bir dairede $120°$'lik daire diliminin alanını ve yay uzunluğunu bulunuz ($\\pi$ cinsinden).",
       "cozum": "Alan $= \\pi\\cdot36\\cdot\\frac{120}{360} = $ **$12\\pi$ cm²**. Yay $= 2\\pi\\cdot6\\cdot\\frac13 = $ **$4\\pi$ cm**. Kontrol: $\\frac{4\\pi\\cdot6}{2} = 12\\pi$ ✓"
      },
      {
       "soru": "Merkezi $O$ ve yarıçapı 5 olan çembere, $|PO| = 13$ olan $P$ noktasından çizilen teğet parçasının uzunluğu kaçtır?",
       "cozum": "$t^2 = 13^2 - 5^2 = 144$ → $t = $ **12**."
      }
     ],
     "ozet": [
      "Teğet, değme noktasındaki yarıçapa diktir; dış noktadan çizilen iki teğet eşit uzunluktadır.",
      "Çevre $2\\pi r$, alan $\\pi r^2$.",
      "Yay ve dilim: tam çemberin $\\alpha/360$'ı kadarı.",
      "Dilim alanı $= \\frac{\\text{yay}\\cdot r}{2}$."
     ]
    }
   },
   {
    "id": "k2",
    "code": "MAT.11.E2",
    "title": {
     "tr": "Prizmalar ve küp: hacim ve yüzey alanı",
     "en": "Prisms and cubes: volume and surface area"
    },
    "content": {
     "anlatim": "# Prizma\n\nİki **eş ve paralel** tabanı olan, yan yüzleri paralelkenar (dik prizmada dikdörtgen) olan cisimdir. Adını tabanından alır: üçgen prizma, kare prizma, altıgen prizma…\n$$V = \\text{Taban alanı}\\times h, \\qquad A = 2\\cdot\\text{Taban alanı} + \\text{Taban çevresi}\\times h$$\n($h$: iki taban arasındaki dik uzaklık; yanal alan dik prizmada **taban çevresi × yükseklik**tir.)\n\n# Dikdörtgenler Prizması ve Küp\n\nAyrıtları $a, b, c$ olan dikdörtgenler prizması:\n- $V = abc$, $A = 2(ab + ac + bc)$\n- Cisim köşegeni: $\\sqrt{a^2 + b^2 + c^2}$\n\nAyrıtı $a$ olan küp:\n- $V = a^3$, $A = 6a^2$, yüz köşegeni $a\\sqrt2$, cisim köşegeni $a\\sqrt3$.\n\n# Ölçek Etkisi\n\nBir cismin bütün uzunlukları $k$ katına çıkarsa **alanları $k^2$**, **hacmi $k^3$** katına çıkar.",
     "ornekler": [
      {
       "soru": "Ayrıtları 3, 4 ve 12 cm olan dikdörtgenler prizmasının hacmini, yüzey alanını ve cisim köşegenini bulunuz.",
       "cozum": "$V = 3\\cdot4\\cdot12 = $ **144 cm³**. $A = 2(12 + 36 + 48) = $ **192 cm²**. Köşegen $= \\sqrt{9 + 16 + 144} = \\sqrt{169} = $ **13 cm**."
      },
      {
       "soru": "Bir küpün ayrıtı 2 katına çıkarılırsa yüzey alanı ve hacmi kaç katına çıkar?",
       "cozum": "Alan $2^2 = $ **4** katına, hacim $2^3 = $ **8** katına çıkar."
      }
     ],
     "ozet": [
      "Prizma: $V = $ taban alanı × yükseklik.",
      "Dikdörtgenler prizması: $V = abc$, $A = 2(ab+ac+bc)$, köşegen $\\sqrt{a^2+b^2+c^2}$.",
      "Küp: $V = a^3$, $A = 6a^2$, cisim köşegeni $a\\sqrt3$.",
      "Uzunluk $k$ katı → alan $k^2$, hacim $k^3$ katı."
     ]
    }
   },
   {
    "id": "k3",
    "code": "MAT.11.E3",
    "title": {
     "tr": "Piramitler: hacim, yüzey alanı ve yan yüz yüksekliği",
     "en": "Pyramids: volume, surface area and slant height"
    },
    "content": {
     "anlatim": "# Piramit\n\nBir çokgen taban ile tabanın dışındaki bir **tepe noktasının** taban köşelerine birleştirilmesiyle oluşan cisimdir. Yan yüzleri üçgendir.\n$$V = \\frac{\\text{Taban alanı}\\times h}{3}$$\nAynı taban ve yükseklikteki prizmanın hacminin **üçte biri** kadardır.\n\n# Düzgün Piramit\n\nTabanı düzgün çokgen ve tepe noktası tabanın merkezinin tam üstünde olan piramittir. Yan yüzler eş ikizkenar üçgenlerdir.\n- **Yan yüz yüksekliği (apotem) $h'$:** Tepeden taban kenarına inen dikme. Kare tabanlı (kenar $a$) düzgün piramitte:\n$$h'^2 = h^2 + \\left(\\frac a2\\right)^2$$\n- Yanal alan $= \\frac{\\text{Taban çevresi}\\times h'}{2}$, Yüzey alanı = taban alanı + yanal alan.\n\n# Düzgün Dörtyüzlü\n\nBütün yüzleri eşkenar üçgen olan piramittir (ayrıt $a$): $A = a^2\\sqrt3$, $V = \\dfrac{a^3\\sqrt2}{12}$.",
     "ornekler": [
      {
       "soru": "Taban kenarı 6 cm, yüksekliği 4 cm olan kare dik piramidin hacmini ve yüzey alanını bulunuz.",
       "cozum": "$V = \\frac{36\\cdot4}{3} = $ **48 cm³**. Yan yüz yüksekliği $h' = \\sqrt{4^2 + 3^2} = 5$. Yanal alan $= \\frac{24\\cdot5}{2} = 60$; yüzey alanı $= 36 + 60 = $ **96 cm²**."
      },
      {
       "soru": "Bir prizma ile aynı taban ve yükseklikteki piramidin hacimleri oranı nedir?",
       "cozum": "$V_{piramit} : V_{prizma} = \\frac13 : 1 = $ **1 : 3**."
      }
     ],
     "ozet": [
      "Piramit hacmi: $\\frac13\\cdot$ taban alanı · yükseklik.",
      "Yan yüz yüksekliği: $h'^2 = h^2 + (a/2)^2$ (kare tabanlı).",
      "Yanal alan = taban çevresi · $h'$ / 2.",
      "Düzgün dörtyüzlü: $V = a^3\\sqrt2/12$."
     ]
    }
   },
   {
    "id": "k4",
    "code": "MAT.11.E4",
    "title": {
     "tr": "Silindir, koni ve küre",
     "en": "Cylinder, cone and sphere"
    },
    "content": {
     "anlatim": "# Silindir (dik dairesel)\n\n$$V = \\pi r^2 h, \\qquad A = 2\\pi r^2 + 2\\pi r h$$\nYanal yüzey açıldığında kenarları $2\\pi r$ ve $h$ olan bir **dikdörtgen** elde edilir.\n\n# Koni (dik dairesel)\n\nAna doğru (yan yüz uzunluğu) $l$: $l^2 = r^2 + h^2$\n$$V = \\frac{\\pi r^2 h}{3}, \\qquad A = \\pi r^2 + \\pi r l$$\nYanal yüzey açıldığında yarıçapı $l$ olan bir **daire dilimi** oluşur; dilimin merkez açısı $\\alpha = 360°\\cdot\\dfrac{r}{l}$.\n\n# Küre\n\n$$V = \\frac43\\pi r^3, \\qquad A = 4\\pi r^2$$\n- Küreyi tam içine alan silindirin (yarıçap $r$, yükseklik $2r$) hacmi $2\\pi r^3$'tür; küre bunun **üçte ikisi**dir (Arşimet'in mezar taşına kazıttığı sonuç).\n- Küre bir düzlemle kesilirse kesit **daire** olur; merkezden $d$ uzaklıktaki kesitin yarıçapı $\\sqrt{r^2 - d^2}$.\n\n# Dönel Cisimler\n\nBir dikdörtgen kenarı etrafında döndürülürse **silindir**, dik üçgen bir dik kenarı etrafında döndürülürse **koni**, yarım daire çapı etrafında döndürülürse **küre** oluşur.",
     "ornekler": [
      {
       "soru": "Yarıçapı 3 cm, yüksekliği 4 cm olan dik koninin hacmini ve yüzey alanını bulunuz.",
       "cozum": "$l = \\sqrt{9 + 16} = 5$. $V = \\frac{\\pi\\cdot9\\cdot4}{3} = $ **$12\\pi$ cm³**. $A = 9\\pi + \\pi\\cdot3\\cdot5 = $ **$24\\pi$ cm²**."
      },
      {
       "soru": "Yarıçapı 6 cm olan metal bir küre eritilerek yarıçapı 2 cm olan kürecikler yapılıyor. Kaç kürecik elde edilir?",
       "cozum": "Hacimler oranı $\\left(\\frac62\\right)^3 = 27$ → **27** kürecik."
      }
     ],
     "ozet": [
      "Silindir: $V = \\pi r^2h$, $A = 2\\pi r^2 + 2\\pi rh$.",
      "Koni: $V = \\frac13\\pi r^2h$, $A = \\pi r^2 + \\pi rl$, $l^2 = r^2 + h^2$.",
      "Küre: $V = \\frac43\\pi r^3$, $A = 4\\pi r^2$.",
      "Koni hacmi aynı taban/yükseklikteki silindirin $\\frac13$'ü; küre çevreleyen silindirin $\\frac23$'ü."
     ]
    }
   }
  ]
 }
];

/* KAMPUSAI ENRICHMENT 1.64 — generated by tools/apply-enrichment.mjs */
(function(){ const additions=[
  {
    "key": "11/matematik",
    "unit": "u5",
    "unitName": "10. Tema: Manners",
    "lesson": {
      "id": "ek164-009",
      "code": "EK.11.009",
      "title": {
        "tr": "Trigonometrik grafikte genlik ve periyot",
        "en": "Amplitude and period"
      },
      "provenance": {
        "authorship": "original-kampusai-supplement",
        "officialOutcome": false,
        "programmeReference": "https://mufredat.meb.gov.tr/ProgramDetay.aspx?PID=343",
        "programmeEdition": "supplement-check-current-TYMM",
        "review": "editorial-schema-math-checked-not-independent-teacher-validation"
      },
      "content": {
        "anlatim": "## Trigonometrik grafikte genlik ve periyot\n\ny=A sin(Bx+C)+D için A düşey ölçeği, D orta çizgiyi belirler. B sıfırdan farklıysa radyanla periyot 2π/|B| olur. Kayma −C/B’dir; yalnız C’ye bakılmaz. Genlik |A| olup negatif A yansımayı da içerir. Önce orta çizgiyi, sonra temel noktaları çiz. Dereceyle çalışıyorsan 2π yerine 360° kullan; birimleri karıştırma.\n\n### Dikkat noktaları\n\n- Genlik |A|.\n- Radyanda periyot 2π/|B|.\n- Kayma −C/B.\n\n> Bu, resmî yeni kazanım kodu değil, KampüsAI tarafından yazılmış ek öğrenme hedefidir.\n\n[Konu kapsamı için MEB programı](https://mufredat.meb.gov.tr/ProgramDetay.aspx?PID=343)",
        "ornekler": [
          {
            "soru": "y=3 sin(2x)−1 için genlik ve periyot?",
            "cozum": "Genlik 3, orta çizgi −1, periyot π radyan."
          }
        ],
        "ozet": [
          "Genlik |A|.",
          "Radyanda periyot 2π/|B|.",
          "Kayma −C/B."
        ]
      }
    }
  }
]; additions.forEach(({key,unit,unitName,lesson})=>{const units=App.data.content[key];let u=units.find(x=>x.id===unit);if(!u){u={id:unit,name:{tr:unitName,en:unitName},outcomes:[]};const at=units.findIndex(x=>/^u/.test(x.id)||(/^t/.test(x.id)&&Number(x.id.slice(1))>Number(unit.slice(1))));if(at<0)units.push(u);else units.splice(at,0,u);}u.outcomes.push(lesson);}); })();

/* KAMPUSAI TEXTBOOK ADDITIONS — tools/apply-textbooks.mjs */
(function () {
  const additions = [
  {
    "key": "11/matematik",
    "unit": "u4",
    "unitName": {
      "tr": "4. Tema: Veri, Sayma ve Olasılık",
      "en": "Theme 4: Data, Counting and Probability"
    },
    "lesson": {
      "id": "meb-nicel",
      "code": "",
      "title": {
        "tr": "İki nicel değişkeni birlikte incelemek",
        "en": "Examining two quantitative variables together"
      },
      "provenance": {
        "authorship": "original-summary-user-supplied-textbook",
        "officialOutcome": false,
        "textbookId": "11-07",
        "pages": "17–63"
      },
      "content": {
        "anlatim": "# İki nicel değişkeni birlikte incelemek\n\nİki sayısal değişkenin değer çiftleri serpilme grafiğinde gösterilebilir. Noktaların yönü ve yayılımı ilişki hakkında bilgi verir. Birlikte değişim tek başına neden-sonuç kanıtı değildir.\n\n## Üzerinde düşün\n\nBir serpilme grafiğinde önce eksenleri ve birimleri, sonra eğilimi ve sıra dışı noktaları incele.\n\n## Kaynaktan çalış\n\nKitabındaki şekil, grafik veya örneği bu anlatımla birlikte incele. Gözlenen bilgiyle kendi çıkarımını ayır ve gerekçeni metindeki bilgilerle destekle.\n\n> MEB · Matematik 11. Sınıf Ders Kitabı · PDF sayfaları 17–63.",
        "ornekler": [
          {
            "soru": "Bu bölümdeki kavramlar birbiriyle nasıl ilişkilidir?",
            "cozum": "İki sayısal değişkenin değer çiftleri serpilme grafiğinde gösterilebilir. Noktaların yönü ve yayılımı ilişki hakkında bilgi verir. Birlikte değişim tek başına neden-sonuç kanıtı değildir."
          }
        ],
        "ozet": [
          "İki sayısal değişkenin değer çiftleri serpilme grafiğinde gösterilebilir.",
          "Bir serpilme grafiğinde önce eksenleri ve birimleri, sonra eğilimi ve sıra dışı noktaları incele."
        ]
      }
    }
  },
  {
    "key": "11/matematik",
    "unit": "meb-trigonometri",
    "unitName": {
      "tr": "Ders kitabı · Trigonometrik fonksiyonlar",
      "en": "Textbook · Trigonometric functions"
    },
    "lesson": {
      "id": "k1",
      "code": "",
      "title": {
        "tr": "Birim çemberden trigonometrik grafiğe",
        "en": "From the unit circle to trigonometric graphs"
      },
      "provenance": {
        "authorship": "original-summary-user-supplied-textbook",
        "officialOutcome": false,
        "textbookId": "11-07",
        "pages": "177–227"
      },
      "content": {
        "anlatim": "# Birim çemberden trigonometrik grafiğe\n\nSinüs ve kosinüs birim çember üzerindeki noktanın koordinatlarıyla ilişkilidir. Fonksiyonlar düzenli aralıklarla aynı değerleri tekrar eder. Grafikten genlik ve periyot okunabilir.\n\n## Üzerinde düşün\n\nGrafikte bir tepe ile bir sonraki aynı tür tepe arasındaki yatay uzaklığı periyotla ilişkilendir.\n\n## Kaynaktan çalış\n\nKitabındaki şekil, grafik veya örneği bu anlatımla birlikte incele. Gözlenen bilgiyle kendi çıkarımını ayır ve gerekçeni metindeki bilgilerle destekle.\n\n> MEB · Matematik 11. Sınıf Ders Kitabı · PDF sayfaları 177–227.",
        "ornekler": [
          {
            "soru": "Bu bölümdeki kavramlar birbiriyle nasıl ilişkilidir?",
            "cozum": "Sinüs ve kosinüs birim çember üzerindeki noktanın koordinatlarıyla ilişkilidir. Fonksiyonlar düzenli aralıklarla aynı değerleri tekrar eder. Grafikten genlik ve periyot okunabilir."
          }
        ],
        "ozet": [
          "Sinüs ve kosinüs birim çember üzerindeki noktanın koordinatlarıyla ilişkilidir.",
          "Grafikte bir tepe ile bir sonraki aynı tür tepe arasındaki yatay uzaklığı periyotla ilişkilendir."
        ]
      }
    }
  },
  {
    "key": "11/matematik",
    "unit": "meb-trigonometri",
    "unitName": {
      "tr": "Ders kitabı · Trigonometrik fonksiyonlar",
      "en": "Textbook · Trigonometric functions"
    },
    "lesson": {
      "id": "k2",
      "code": "",
      "title": {
        "tr": "Periyodik modellerde çözüm aralığı",
        "en": "Solution intervals in periodic models"
      },
      "provenance": {
        "authorship": "original-summary-user-supplied-textbook",
        "officialOutcome": false,
        "textbookId": "11-07",
        "pages": "228–237"
      },
      "content": {
        "anlatim": "# Periyodik modellerde çözüm aralığı\n\nTrigonometriyle modellenen bir problemde eşitliği sağlayan değerler tekrarlanabilir. Problemde verilen zaman veya açı aralığı, geçerli çözümleri sınırlar.\n\n## Üzerinde düşün\n\nÇözümleri bulduktan sonra yalnız istenen aralıkta kalanları seç.\n\n## Kaynaktan çalış\n\nKitabındaki şekil, grafik veya örneği bu anlatımla birlikte incele. Gözlenen bilgiyle kendi çıkarımını ayır ve gerekçeni metindeki bilgilerle destekle.\n\n> MEB · Matematik 11. Sınıf Ders Kitabı · PDF sayfaları 228–237.",
        "ornekler": [
          {
            "soru": "Bu bölümdeki kavramlar birbiriyle nasıl ilişkilidir?",
            "cozum": "Trigonometriyle modellenen bir problemde eşitliği sağlayan değerler tekrarlanabilir. Problemde verilen zaman veya açı aralığı, geçerli çözümleri sınırlar."
          }
        ],
        "ozet": [
          "Trigonometriyle modellenen bir problemde eşitliği sağlayan değerler tekrarlanabilir.",
          "Çözümleri bulduktan sonra yalnız istenen aralıkta kalanları seç."
        ]
      }
    }
  },
  {
    "key": "11/matematik",
    "unit": "meb-ustel-log",
    "unitName": {
      "tr": "Ders kitabı · Üstel ve logaritmik fonksiyonlar",
      "en": "Textbook · Exponential and logarithmic functions"
    },
    "lesson": {
      "id": "k1",
      "code": "",
      "title": {
        "tr": "Üstel değişim ve ters fonksiyon",
        "en": "Exponential change and the inverse function"
      },
      "provenance": {
        "authorship": "original-summary-user-supplied-textbook",
        "officialOutcome": false,
        "textbookId": "11-07",
        "pages": "248–278"
      },
      "content": {
        "anlatim": "# Üstel değişim ve ters fonksiyon\n\nÜstel modelde girdi eşit adımlarla artarken çıktı aynı oranla çarpılır. Tabanın 1'den büyük ya da 0 ile 1 arasında olması artış veya azalışı belirler. Ters işlem girdi ve çıktı rollerini değiştirir.\n\n## Üzerinde düşün\n\nEşit artışlarla değişen bir tabloyu, eşit çarpanlarla değişen bir tablodan ayır.\n\n## Kaynaktan çalış\n\nKitabındaki şekil, grafik veya örneği bu anlatımla birlikte incele. Gözlenen bilgiyle kendi çıkarımını ayır ve gerekçeni metindeki bilgilerle destekle.\n\n> MEB · Matematik 11. Sınıf Ders Kitabı · PDF sayfaları 248–278.",
        "ornekler": [
          {
            "soru": "Bu bölümdeki kavramlar birbiriyle nasıl ilişkilidir?",
            "cozum": "Üstel modelde girdi eşit adımlarla artarken çıktı aynı oranla çarpılır. Tabanın 1'den büyük ya da 0 ile 1 arasında olması artış veya azalışı belirler. Ters işlem girdi ve çıktı rollerini değiştirir."
          }
        ],
        "ozet": [
          "Üstel modelde girdi eşit adımlarla artarken çıktı aynı oranla çarpılır.",
          "Eşit artışlarla değişen bir tabloyu, eşit çarpanlarla değişen bir tablodan ayır."
        ]
      }
    }
  },
  {
    "key": "11/matematik",
    "unit": "meb-ustel-log",
    "unitName": {
      "tr": "Ders kitabı · Üstel ve logaritmik fonksiyonlar",
      "en": "Textbook · Exponential and logarithmic functions"
    },
    "lesson": {
      "id": "k2",
      "code": "",
      "title": {
        "tr": "Logaritma ve model çözümü",
        "en": "Logarithms and solving models"
      },
      "provenance": {
        "authorship": "original-summary-user-supplied-textbook",
        "officialOutcome": false,
        "textbookId": "11-07",
        "pages": "279–315"
      },
      "content": {
        "anlatim": "# Logaritma ve model çözümü\n\nLogaritma, verilen bir tabanda hangi üssün belirli bir pozitif değeri verdiğini ifade eder. Üstel ve logaritmik fonksiyonlar birbirinin tersidir. Denklem ve eşitsizliklerde taban ile tanım kümesi dikkate alınır.\n\n## Üzerinde düşün\n\nLogaritma içindeki ifadenin pozitif olması gereken değerleri, denklemi çözmeden önce belirle.\n\n## Kaynaktan çalış\n\nKitabındaki şekil, grafik veya örneği bu anlatımla birlikte incele. Gözlenen bilgiyle kendi çıkarımını ayır ve gerekçeni metindeki bilgilerle destekle.\n\n> MEB · Matematik 11. Sınıf Ders Kitabı · PDF sayfaları 279–315.",
        "ornekler": [
          {
            "soru": "Bu bölümdeki kavramlar birbiriyle nasıl ilişkilidir?",
            "cozum": "Logaritma, verilen bir tabanda hangi üssün belirli bir pozitif değeri verdiğini ifade eder. Üstel ve logaritmik fonksiyonlar birbirinin tersidir. Denklem ve eşitsizliklerde taban ile tanım kümesi dikkate alınır."
          }
        ],
        "ozet": [
          "Logaritma, verilen bir tabanda hangi üssün belirli bir pozitif değeri verdiğini ifade eder.",
          "Logaritma içindeki ifadenin pozitif olması gereken değerleri, denklemi çözmeden önce belirle."
        ]
      }
    }
  },
  {
    "key": "11/matematik",
    "unit": "meb-fonksiyon",
    "unitName": {
      "tr": "Ders kitabı · Fonksiyonlarda işlemler",
      "en": "Textbook · Function operations"
    },
    "lesson": {
      "id": "k1",
      "code": "",
      "title": {
        "tr": "Fonksiyon bileşkesinde işlem sırası",
        "en": "Order of operations in function composition"
      },
      "provenance": {
        "authorship": "original-summary-user-supplied-textbook",
        "officialOutcome": false,
        "textbookId": "11-07",
        "pages": "327–352"
      },
      "content": {
        "anlatim": "# Fonksiyon bileşkesinde işlem sırası\n\nBileşke, bir fonksiyonun çıktısını diğerine girdi olarak verir. İlk işlemin çıktısı sonraki fonksiyonun tanım kümesinde olmalıdır. Sırayı değiştirmek sonucu değiştirebilir.\n\n## Üzerinde düşün\n\nİki işlevi içeren bir akış şemasında hangi işlemin önce uygulandığını işaretle.\n\n## Kaynaktan çalış\n\nKitabındaki şekil, grafik veya örneği bu anlatımla birlikte incele. Gözlenen bilgiyle kendi çıkarımını ayır ve gerekçeni metindeki bilgilerle destekle.\n\n> MEB · Matematik 11. Sınıf Ders Kitabı · PDF sayfaları 327–352.",
        "ornekler": [
          {
            "soru": "Bu bölümdeki kavramlar birbiriyle nasıl ilişkilidir?",
            "cozum": "Bileşke, bir fonksiyonun çıktısını diğerine girdi olarak verir. İlk işlemin çıktısı sonraki fonksiyonun tanım kümesinde olmalıdır. Sırayı değiştirmek sonucu değiştirebilir."
          }
        ],
        "ozet": [
          "Bileşke, bir fonksiyonun çıktısını diğerine girdi olarak verir.",
          "İki işlevi içeren bir akış şemasında hangi işlemin önce uygulandığını işaretle."
        ]
      }
    }
  },
  {
    "key": "11/matematik",
    "unit": "meb-fonksiyon",
    "unitName": {
      "tr": "Ders kitabı · Fonksiyonlarda işlemler",
      "en": "Textbook · Function operations"
    },
    "lesson": {
      "id": "k2",
      "code": "",
      "title": {
        "tr": "Fonksiyonların dört işlemi",
        "en": "The four operations on functions"
      },
      "provenance": {
        "authorship": "original-summary-user-supplied-textbook",
        "officialOutcome": false,
        "textbookId": "11-07",
        "pages": "353–367"
      },
      "content": {
        "anlatim": "# Fonksiyonların dört işlemi\n\nFonksiyonlar noktasal olarak toplanabilir, çıkarılabilir, çarpılabilir ve bölünebilir. Ortak tanım kümesi dikkate alınır. Bölmede payda fonksiyonunun değeri sıfır olmamalıdır.\n\n## Üzerinde düşün\n\nBir bölüm fonksiyonunun tanım kümesini bulurken iki ayrı fonksiyonun koşullarına ek olarak paydayı denetle.\n\n## Kaynaktan çalış\n\nKitabındaki şekil, grafik veya örneği bu anlatımla birlikte incele. Gözlenen bilgiyle kendi çıkarımını ayır ve gerekçeni metindeki bilgilerle destekle.\n\n> MEB · Matematik 11. Sınıf Ders Kitabı · PDF sayfaları 353–367.",
        "ornekler": [
          {
            "soru": "Bu bölümdeki kavramlar birbiriyle nasıl ilişkilidir?",
            "cozum": "Fonksiyonlar noktasal olarak toplanabilir, çıkarılabilir, çarpılabilir ve bölünebilir. Ortak tanım kümesi dikkate alınır. Bölmede payda fonksiyonunun değeri sıfır olmamalıdır."
          }
        ],
        "ozet": [
          "Fonksiyonlar noktasal olarak toplanabilir, çıkarılabilir, çarpılabilir ve bölünebilir.",
          "Bir bölüm fonksiyonunun tanım kümesini bulurken iki ayrı fonksiyonun koşullarına ek olarak paydayı denetle."
        ]
      }
    }
  },
  {
    "key": "11/matematik",
    "unit": "meb-nicelik",
    "unitName": {
      "tr": "Temel Matematik · Nicelikler ve değişimler",
      "en": "Basic mathematics · Quantities and change"
    },
    "lesson": {
      "id": "k1",
      "code": "",
      "title": {
        "tr": "Doğru orantılı değişim",
        "en": "Directly proportional change"
      },
      "provenance": {
        "authorship": "original-summary-user-supplied-textbook",
        "officialOutcome": false,
        "textbookId": "11-09",
        "pages": "14–32"
      },
      "content": {
        "anlatim": "# Doğru orantılı değişim\n\nBir nicelik diğerinin sabit katıysa oran değişmez. Model y = kx biçimindedir ve grafiği orijinden geçer. k oranı ve değişim hızını gösterir.\n\n## Üzerinde düşün\n\nBir tabloda x iki katına çıkınca y'nin ne olduğunu incele. Yalnız artan her tablo doğru orantılı değildir.\n\n## Kaynaktan çalış\n\nKitabındaki şekil, grafik veya örneği bu anlatımla birlikte incele. Gözlenen bilgiyle kendi çıkarımını ayır ve gerekçeni metindeki bilgilerle destekle.\n\n> MEB · Temel Matematik 11. Sınıf Ders Kitabı · PDF sayfaları 14–32.",
        "ornekler": [
          {
            "soru": "Bu bölümdeki kavramlar birbiriyle nasıl ilişkilidir?",
            "cozum": "Bir nicelik diğerinin sabit katıysa oran değişmez. Model y = kx biçimindedir ve grafiği orijinden geçer. k oranı ve değişim hızını gösterir."
          }
        ],
        "ozet": [
          "Bir nicelik diğerinin sabit katıysa oran değişmez.",
          "Bir tabloda x iki katına çıkınca y'nin ne olduğunu incele. Yalnız artan her tablo doğru orantılı değildir."
        ]
      }
    }
  },
  {
    "key": "11/matematik",
    "unit": "meb-nicelik",
    "unitName": {
      "tr": "Temel Matematik · Nicelikler ve değişimler",
      "en": "Basic mathematics · Quantities and change"
    },
    "lesson": {
      "id": "k2",
      "code": "",
      "title": {
        "tr": "Ters orantılı değişim",
        "en": "Inversely proportional change"
      },
      "provenance": {
        "authorship": "original-summary-user-supplied-textbook",
        "officialOutcome": false,
        "textbookId": "11-09",
        "pages": "33–45"
      },
      "content": {
        "anlatim": "# Ters orantılı değişim\n\nTers orantıda iki niceliğin çarpımı sabittir. Model y = k/x biçimindedir. Payda sıfır olamaz ve günlük yaşam problemleri ek sınırlar getirebilir.\n\n## Üzerinde düşün\n\nSabit bir işi paylaşan kişi sayısı iki katına çıktığında, eşit hızla çalışma varsayımı altında süreyi karşılaştır.\n\n## Kaynaktan çalış\n\nKitabındaki şekil, grafik veya örneği bu anlatımla birlikte incele. Gözlenen bilgiyle kendi çıkarımını ayır ve gerekçeni metindeki bilgilerle destekle.\n\n> MEB · Temel Matematik 11. Sınıf Ders Kitabı · PDF sayfaları 33–45.",
        "ornekler": [
          {
            "soru": "Bu bölümdeki kavramlar birbiriyle nasıl ilişkilidir?",
            "cozum": "Ters orantıda iki niceliğin çarpımı sabittir. Model y = k/x biçimindedir. Payda sıfır olamaz ve günlük yaşam problemleri ek sınırlar getirebilir."
          }
        ],
        "ozet": [
          "Ters orantıda iki niceliğin çarpımı sabittir.",
          "Sabit bir işi paylaşan kişi sayısı iki katına çıktığında, eşit hızla çalışma varsayımı altında süreyi karşılaştır."
        ]
      }
    }
  },
  {
    "key": "11/matematik",
    "unit": "meb-nicelik",
    "unitName": {
      "tr": "Temel Matematik · Nicelikler ve değişimler",
      "en": "Basic mathematics · Quantities and change"
    },
    "lesson": {
      "id": "k3",
      "code": "",
      "title": {
        "tr": "Doğrusal ve rasyonel model seçimi",
        "en": "Choosing linear and rational models"
      },
      "provenance": {
        "authorship": "original-summary-user-supplied-textbook",
        "officialOutcome": false,
        "textbookId": "11-09",
        "pages": "46–58"
      },
      "content": {
        "anlatim": "# Doğrusal ve rasyonel model seçimi\n\nÖnce verilen nicelikler arasındaki ilişkiyi belirle. Sabit oran ve sabit çarpım farklı modeller gerektirir. Denklem veya eşitsizlikten çıkan çözüm gerçek durumun koşullarında kontrol edilir.\n\n## Üzerinde düşün\n\nBir model çözümünde negatif süre veya sıfır payda çıkarsa bunun neden geçersiz olduğunu açıkla.\n\n## Kaynaktan çalış\n\nKitabındaki şekil, grafik veya örneği bu anlatımla birlikte incele. Gözlenen bilgiyle kendi çıkarımını ayır ve gerekçeni metindeki bilgilerle destekle.\n\n> MEB · Temel Matematik 11. Sınıf Ders Kitabı · PDF sayfaları 46–58.",
        "ornekler": [
          {
            "soru": "Bu bölümdeki kavramlar birbiriyle nasıl ilişkilidir?",
            "cozum": "Önce verilen nicelikler arasındaki ilişkiyi belirle. Sabit oran ve sabit çarpım farklı modeller gerektirir. Denklem veya eşitsizlikten çıkan çözüm gerçek durumun koşullarında kontrol edilir."
          }
        ],
        "ozet": [
          "Önce verilen nicelikler arasındaki ilişkiyi belirle.",
          "Bir model çözümünde negatif süre veya sıfır payda çıkarsa bunun neden geçersiz olduğunu açıkla."
        ]
      }
    }
  },
  {
    "key": "11/matematik",
    "unit": "meb-geometri",
    "unitName": {
      "tr": "Temel Matematik · Geometrik şekiller",
      "en": "Basic mathematics · Geometric shapes"
    },
    "lesson": {
      "id": "k1",
      "code": "",
      "title": {
        "tr": "Dörtgenlerin kenar, köşegen ve alanı",
        "en": "Sides, diagonals and area of quadrilaterals"
      },
      "provenance": {
        "authorship": "original-summary-user-supplied-textbook",
        "officialOutcome": false,
        "textbookId": "11-09",
        "pages": "72–144"
      },
      "content": {
        "anlatim": "# Dörtgenlerin kenar, köşegen ve alanı\n\nDörtgenler kenarların paralelliğine, uzunluğuna ve açılarına göre sınıflandırılabilir. Köşegenlerin eş, dik veya birbirini ortalaması farklı türlerin özellikleridir.\n\n## Üzerinde düşün\n\nBir dörtgenin türünü yalnız bir görünüşe göre değil, verilen özelliklerle gerekçelendir.\n\n## Kaynaktan çalış\n\nKitabındaki şekil, grafik veya örneği bu anlatımla birlikte incele. Gözlenen bilgiyle kendi çıkarımını ayır ve gerekçeni metindeki bilgilerle destekle.\n\n> MEB · Temel Matematik 11. Sınıf Ders Kitabı · PDF sayfaları 72–144.",
        "ornekler": [
          {
            "soru": "Bu bölümdeki kavramlar birbiriyle nasıl ilişkilidir?",
            "cozum": "Dörtgenler kenarların paralelliğine, uzunluğuna ve açılarına göre sınıflandırılabilir. Köşegenlerin eş, dik veya birbirini ortalaması farklı türlerin özellikleridir."
          }
        ],
        "ozet": [
          "Dörtgenler kenarların paralelliğine, uzunluğuna ve açılarına göre sınıflandırılabilir.",
          "Bir dörtgenin türünü yalnız bir görünüşe göre değil, verilen özelliklerle gerekçelendir."
        ]
      }
    }
  },
  {
    "key": "11/matematik",
    "unit": "meb-geometri",
    "unitName": {
      "tr": "Temel Matematik · Geometrik şekiller",
      "en": "Basic mathematics · Geometric shapes"
    },
    "lesson": {
      "id": "k2",
      "code": "",
      "title": {
        "tr": "Çokgenlerde açı ve köşegen",
        "en": "Angles and diagonals in polygons"
      },
      "provenance": {
        "authorship": "original-summary-user-supplied-textbook",
        "officialOutcome": false,
        "textbookId": "11-09",
        "pages": "145–167"
      },
      "content": {
        "anlatim": "# Çokgenlerde açı ve köşegen\n\nBir dışbükey çokgen üçgenlere ayrılarak iç açıları incelenebilir. Köşegen iki komşu olmayan köşeyi birleştirir. Şeklin özellikleri günlük tasarım örneklerine uygulanabilir.\n\n## Üzerinde düşün\n\nBir beşgenin tek köşesinden çizilen köşegenleri ve ortaya çıkan üçgenleri say.\n\n## Kaynaktan çalış\n\nKitabındaki şekil, grafik veya örneği bu anlatımla birlikte incele. Gözlenen bilgiyle kendi çıkarımını ayır ve gerekçeni metindeki bilgilerle destekle.\n\n> MEB · Temel Matematik 11. Sınıf Ders Kitabı · PDF sayfaları 145–167.",
        "ornekler": [
          {
            "soru": "Bu bölümdeki kavramlar birbiriyle nasıl ilişkilidir?",
            "cozum": "Bir dışbükey çokgen üçgenlere ayrılarak iç açıları incelenebilir. Köşegen iki komşu olmayan köşeyi birleştirir. Şeklin özellikleri günlük tasarım örneklerine uygulanabilir."
          }
        ],
        "ozet": [
          "Bir dışbükey çokgen üçgenlere ayrılarak iç açıları incelenebilir.",
          "Bir beşgenin tek köşesinden çizilen köşegenleri ve ortaya çıkan üçgenleri say."
        ]
      }
    }
  },
  {
    "key": "11/matematik",
    "unit": "meb-veri",
    "unitName": {
      "tr": "Temel Matematik · İstatistiksel araştırma",
      "en": "Basic mathematics · Statistical inquiry"
    },
    "lesson": {
      "id": "k1",
      "code": "",
      "title": {
        "tr": "İki nicel değişkende ilişki",
        "en": "Relationship between two quantitative variables"
      },
      "provenance": {
        "authorship": "original-summary-user-supplied-textbook",
        "officialOutcome": false,
        "textbookId": "11-09",
        "pages": "186–205"
      },
      "content": {
        "anlatim": "# İki nicel değişkende ilişki\n\nHer gözlem için iki sayısal değer bir çift oluşturur. Serpilme grafiğinde değer çiftleri görünür, noktaların yönü ve saçılması yorumlanır. İlişki kurarken aykırı gözlemler de incelenir.\n\n## Üzerinde düşün\n\nAynı grafikte güçlü bir eğilim ve bu eğilimden uzak bir nokta varsa ikisini ayrı ayrı tanımla.\n\n## Kaynaktan çalış\n\nKitabındaki şekil, grafik veya örneği bu anlatımla birlikte incele. Gözlenen bilgiyle kendi çıkarımını ayır ve gerekçeni metindeki bilgilerle destekle.\n\n> MEB · Temel Matematik 11. Sınıf Ders Kitabı · PDF sayfaları 186–205.",
        "ornekler": [
          {
            "soru": "Bu bölümdeki kavramlar birbiriyle nasıl ilişkilidir?",
            "cozum": "Her gözlem için iki sayısal değer bir çift oluşturur. Serpilme grafiğinde değer çiftleri görünür, noktaların yönü ve saçılması yorumlanır. İlişki kurarken aykırı gözlemler de incelenir."
          }
        ],
        "ozet": [
          "Her gözlem için iki sayısal değer bir çift oluşturur.",
          "Aynı grafikte güçlü bir eğilim ve bu eğilimden uzak bir nokta varsa ikisini ayrı ayrı tanımla."
        ]
      }
    }
  }
];
  additions.forEach(({key, unit, unitName, lesson}) => {
    const units = App.data.content[key];
    let parent = units.find(row => row.id === unit);
    if (!parent) { parent = {id: unit, name: unitName, outcomes: []}; units.push(parent); }
    if (!parent.outcomes.some(row => row.id === lesson.id)) parent.outcomes.push(lesson);
  });
})();
/* KAMPUSAI GENISLETME — tools/apply-genisletme.mjs ile üretildi; kaynak: curriculum/genisletme */
(function(){var A=[{"c":"11/matematik","u":"u1","o":"k1","m":"## Doğru Orantıyı Grafikten Tanımak\nDoğru orantı $y=kx$ biçimindedir ve grafiği **mutlaka orijinden** geçer. $y=mx+n$ doğrusunda $n\\ne 0$ ise değişim doğrusaldır ama orantılı değildir: taksi ücreti yola göre doğrusal artar, fakat açılış ücreti nedeniyle yol iki katına çıkınca ücret iki katına çıkmaz.\nKontrol yolu: tabloda $\\dfrac{y}{x}$ sabitse doğru orantı, yalnızca $\\dfrac{\\Delta y}{\\Delta x}$ sabitse doğrusal fonksiyon vardır.","s":["$\\dfrac{y}{x}$ sabit: doğru orantı. $\\dfrac{\\Delta y}{\\Delta x}$ sabit: doğrusal değişim."],"g":[{"h":"Doğru Orantıyı Grafikten Tanımak","s":"grafik | Orantılı ve yalnızca doğrusal değişim | y=2x ; y=x+3 ; x: 0..6 ; y: 0..12 ; nokta (3,6) eşitlik ; eksen x , y"}]},{"c":"11/matematik","u":"u1","o":"k2","m":"## Hiperbolün Davranışı\n$x$ sıfıra yaklaştıkça $|y|$ sınırsız büyür; $x$ çok büyüdükçe $y$ sıfıra yaklaşır ama sıfır olmaz. Bu yüzden eksenler **asimptottur**. Eğri orijine göre simetriktir (tek fonksiyon). $k<0$ ise dallar II. ve IV. bölgeye geçer.\n\n**Dikkat:** $f(x)=\\dfrac{4}{x}$ her bir aralıkta azalandır; \"tüm tanım kümesinde azalan\" denmez, çünkü $-2<2$ iken $f(-2)<f(2)$'dir.","s":["$y=k/x$ eksenleri kesmez; eksenler asimptottur."],"g":[{"h":"Hiperbolün Davranışı","s":"grafik | $k>0$ için f(x) = 4/x | y=4/x ; x: -6..6 ; y: -6..6 ; nokta (2,2) (2, 2) ; nokta (-2,-2) (−2, −2)"}]},{"c":"11/matematik","u":"u1","o":"k3","m":"## Problemi Modele Çevirmek\nBir havuzu A musluğu 6, B musluğu 3 saatte dolduruyorsa bir saatte $\\dfrac16+\\dfrac13=\\dfrac12$ havuz dolar; süre 2 saattir. Süreler toplanmaz, **birim zamandaki işler** toplanır.\n\nEşitsizlikte negatif sayıyla çarpma ya da bölme yönü değiştirir. Rasyonel denklemde bulunan kök paydayı sıfır yapıyorsa çözüm kümesine alınmaz.","s":["İşçi–havuz problemlerinde birim zamandaki işler toplanır."],"g":[{"h":"Problemi Modele Çevirmek","s":"akis | Modelleme adımları | Bilinmeyen: birimiyle tanımla > İlişki: oran, fark ya da çarpım > Denklem: tek bilinmeyene indir > Denetle: tanım kümesi ve birim"}]},{"c":"11/matematik","u":"u1","o":"k4","m":"## Eğim ve Uzaklığı Aynı Şekilde Görmek\nYatay fark 4, dikey fark 3'tür. **Eğim** $m=\\dfrac{3}{4}$, **uzaklık** $\\sqrt{4^2+3^2}=5$ olur. İkisi de aynı dik üçgenden okunur: eğim kenarların oranı, uzaklık hipotenüstür.\n\nParalel doğrularda $m_1=m_2$; dik doğrularda $m_1\\cdot m_2=-1$. $x=a$ doğrusunun eğimi tanımsız olduğundan bu çarpım kuralı yalnız eğimi olan doğrulara uygulanır.","s":["Eğim = dikey fark / yatay fark; uzaklık aynı üçgenin hipotenüsüdür."],"g":[{"h":"Eğim ve Uzaklığı Aynı Şekilde Görmek","s":"grafik | A(1, 2) ve B(5, 5) noktalarından geçen doğru | y=0.75x+1.25 ; x: 0..7 ; y: 0..7 ; nokta (1,2) A ; nokta (5,5) B ; veri (1,2) (5,2) (5,5)"}]},{"c":"11/matematik","u":"u2","o":"k1","m":"## Dörtgenler Ailesi\nÖzellikler **kalıtılır**: kare hem dikdörtgen hem eşkenar dörtgen olduğundan köşegenleri eşittir, diktir ve birbirini ortalar. Tersi doğru değildir: köşegenleri eşit her dörtgen dikdörtgen olmaz (ikizkenar yamuk da olabilir).\nKöşegenleri dik kesişen dörtgenin alanı $\\dfrac{e\\cdot f}{2}$'dir.","s":["Kare, dikdörtgen ve eşkenar dörtgenin bütün özelliklerini taşır."],"g":[{"h":"Dörtgenler Ailesi","s":"agac | Hangi özellik nereden gelir? | Dörtgen ; Yamuk: en az bir çift kenar paralel ; Paralelkenar: karşılıklı kenarlar paralel, köşegenler birbirini ortalar ; Dikdörtgen: açılar 90°, köşegenler eşit ; Eşkenar dörtgen: kenarlar eşit, köşegenler dik ; Kare: dikdörtgen ve eşkenar dörtgen"},{"h":"Dörtgenler Ailesi","s":"cizim | Eşkenar dörtgende köşegenler | cokgen 0,0 4,3 8,0 4,-3 ; kesik 0,0 8,0 ; kesik 4,3 4,-3 ; dik 4,0 0 ; yazi 2,0.35 e/2 ; yazi 4.5,1.5 f/2"}]},{"c":"11/matematik","u":"u2","o":"k2","m":"## Formül Nereden Geliyor?\nBir köşeden $n-3$ köşegen çizilir ve $n-2$ üçgen oluşur; iç açılar toplamı bu yüzden $(n-2)\\cdot180^\\circ$'dir. Her köşegen iki köşeden sayıldığı için toplam köşegen $\\dfrac{n(n-3)}{2}$ olur.\n## İçbükey Çokgen\nEn az bir iç açısı $180^\\circ$'den büyük olan çokgen **içbükeydir**; en az bir köşegeninin tamamı ya da bir parçası dışarıda kalır. İç açı toplamı kuralı içbükeyde de geçerlidir.","q":[{"soru":"İçbükey bir beşgenin iç açılarından dördü $70^\\circ,60^\\circ,80^\\circ,90^\\circ$'dir. Beşinci açı kaç derecedir?","cozum":"Toplam $(5-2)\\cdot180^\\circ=540^\\circ$'dir. $540^\\circ-300^\\circ=240^\\circ$. Açı $180^\\circ$'den büyük olduğu için beşgen gerçekten içbükeydir."}],"s":["İçbükey çokgende $180^\\circ$'den büyük bir iç açı bulunur; açı toplamı formülü değişmez."],"g":[{"h":"Formül Nereden Geliyor?","s":"cizim | Bir köşeden çizilen köşegenler altıgeni 4 üçgene ayırır | cokgen 2,0 1,1.73 -1,1.73 -2,0 -1,-1.73 1,-1.73 ; kesik 2,0 -1,1.73 ; kesik 2,0 -2,0 ; kesik 2,0 -1,-1.73 ; yazi 2.3,0 A"},{"h":"İçbükey Çokgen","s":"cizim | Dışbükey ve içbükey dörtgen | cokgen 0,0 3,0 3.4,2 0.4,2.4 ; cokgen 5,0 7,1 9,0 7,3 ; kesik 5,0 9,0 ; yazi 1.6,-0.5 dışbükey ; yazi 7,-0.5 içbükey"}]},{"c":"11/matematik","u":"u3","o":"k1","m":"## Üç Kuralı Bir Arada Kullanmak\nKenarları 5 ve 8 olan üçgende üçüncü kenar $3<x<13$ aralığındadır. En uzun kenarın karesine bakarak açı türü bulunur: $c^2<a^2+b^2$ dar, $c^2=a^2+b^2$ dik, $c^2>a^2+b^2$ geniş açılı.\nBüyük açının karşısında büyük kenar bulunur. Dik üçgende bu nedenle hipotenüs en uzun kenardır. Sık görülen üçlüler: 3-4-5, 5-12-13, 8-15-17 ve katları.","q":[{"soru":"Kenarları 6, 7 ve 10 olan üçgen açılarına göre hangi türdendir?","cozum":"$10^2=100$ ve $6^2+7^2=85$. $100>85$ olduğundan 10'un karşısındaki açı geniştir: üçgen **geniş açılıdır**."}],"s":["En uzun kenarın karesi, açı türünü belirler."],"g":[{"h":"Üç Kuralı Bir Arada Kullanmak","s":"dogru | Üçüncü kenar için olası uzunluklar | 0..15 ; (3, 13) x"},{"h":"Üç Kuralı Bir Arada Kullanmak","s":"cizim | 3-4-5 üçgeni | cokgen 0,0 4,0 4,3 ; dik 4,0 90 ; yazi 2,-0.35 4 ; yazi 4.35,1.5 3 ; yazi 1.75,1.75 5 ; aci 0,0 0.8 0 36.9 α"}]},{"c":"11/matematik","u":"u3","o":"k2","m":"## Benzerliği Şekilde Yakalamak\n$DE\\parallel BC$ ise $\\dfrac{AD}{AB}=\\dfrac{AE}{AC}=\\dfrac{DE}{BC}=k$ olur. Çevreler oranı $k$, **alanlar oranı** $k^2$'dir. Şekilde $k=\\dfrac12$ olduğu için üstteki üçgen büyük üçgenin çeyreğidir; yarısı değildir.\n\nEn sık hata, $\\dfrac{AD}{DB}$ oranını $\\dfrac{DE}{BC}$ ile eşitlemektir. $DE$ yalnızca **bütün kenar** $AB$ ile kurulan oranda yer alır.","q":[{"soru":"$AD=4$, $DB=2$ ve $DE=6$ ise $BC$ kaçtır ($DE\\parallel BC$)?","cozum":"$\\dfrac{AD}{AB}=\\dfrac{4}{6}=\\dfrac{6}{BC}$ olduğundan $BC=9$ bulunur. Paydaya $DB$ değil $AB=6$ yazılır."}],"s":["Benzerlik oranı $k$ ise çevreler oranı $k$, alanlar oranı $k^2$'dir."],"g":[{"h":"Benzerliği Şekilde Yakalamak","s":"cizim | DE // BC: küçük üçgen büyüğe benzer | cokgen 0,0 8,0 3,6 ; kalin 1.5,3 5.5,3 ; yazi 3,6.5 A ; yazi -0.4,0 B ; yazi 8.4,0 C ; yazi 1.1,3.2 D ; yazi 6,3.2 E"}]},{"c":"11/matematik","u":"u3","o":"k3","m":"## Ağırlık Merkezi ve Alanlar\nAğırlık merkezi $G$, kenarortayı köşeden itibaren $2:1$ oranında böler. Üç kenarortay üçgeni **alanları eşit altı parçaya** ayırır.\n\nAçıortay ise alanı eşit bölmez: $\\dfrac{BN}{NC}=\\dfrac{AB}{AC}$ olduğundan parçaların alanları da kenarlar oranındadır. Yükseklikleri ortak üçgenlerde alanlar oranı tabanlar oranına eşittir; iki teoremi birleştiren fikir budur.","s":["Kenarortay alanı ikiye böler, açıortay kenarlar oranında böler."],"g":[{"h":"Ağırlık Merkezi ve Alanlar","s":"cizim | Kenarortaylar ağırlık merkezinde kesişir | cokgen 0,0 8,0 2,6 ; kesik 0,0 5,3 ; kesik 8,0 1,3 ; kesik 2,6 4,0 ; nokta 3.33,2 G"}]},{"c":"11/matematik","u":"u4","o":"k1","m":"## Permütasyon mu, Kombinasyon mu?\n5 kişiden başkan ve yardımcı $P(5,2)=20$, iki temsilci $C(5,2)=10$ yolla seçilir. Her ikili $2!$ kez sıralandığı için $P(n,r)=C(n,r)\\cdot r!$ olur.\n## Koşullu Sayma\n\"En az bir\" sorularında tümünden **hiç** durumunu çıkarmak kısa yoldur. \"Yan yana\" denirse grup tek nesne sayılır, sonra kendi içinde sıralanır: 5 kişiden 2'si yan yana ise $4!\\cdot2!=48$.","s":["\"En az bir\" = tüm durumlar − hiç."],"g":[{"h":"Permütasyon mu, Kombinasyon mu?","s":"agac | Karar soruları | Sıra değişince sonuç değişir mi? ; Evet – permütasyon: başkan ve yardımcı seçmek, şifre oluşturmak, yarışta ilk üç ; Hayır – kombinasyon: iki temsilci seçmek, takım kurmak, el sıkışma"}]},{"c":"11/matematik","u":"u4","o":"k2","m":"## Dağılımı Okumak\nToplamların olasılıkları eşit değildir; 7'yi veren 6 sıralı ikili vardır. Olasılıkta payda, **eş olası** sonuçların sayısı olmalıdır.\n\nVeri yorumlarken ortalama uç değerden etkilenir, ortanca daha dirençlidir. Yayılım için **açıklık**, **çeyrekler açıklığı** ve **standart sapma** karşılaştırılır: ortalamaları eşit iki sınıftan standart sapması küçük olan daha tutarlıdır.","s":["Klasik olasılıkta sonuçlar eş olası olmalıdır."],"g":[{"h":"Dağılımı Okumak","s":"cubuk | İki zar atışında toplamın olasılığı (36 üzerinden) | Toplam 2=1 ; Toplam 4=3 ; Toplam 6=5 ; Toplam 7=6 ; Toplam 8=5 ; Toplam 10=3 ; Toplam 12=1"}]},{"c":"11/matematik","u":"u4","o":"k3","m":"## İki Yönlü Tabloda Koşul\n\"Spor yaptığı bilinen birinin gözlüklü olması\": örnek uzay 24'e iner, $P=\\dfrac{6}{24}=\\dfrac14$. Tüm sınıfta gözlüklü oranı da $\\dfrac{10}{40}=\\dfrac14$ olduğu için iki olay **bağımsızdır**.\n## İlişkililik\nSatır oranları birbirinden belirgin biçimde farklıysa iki kategorik değişken **ilişkilidir**. Bu, birinin diğerine neden olduğunu göstermez. Bağımsız olaylar ile ayrık olaylar da karıştırılmaz: olasılığı sıfır olmayan ayrık olaylar bağımsız olamaz.","s":["$P(A|B)=P(A)$ ise $A$ ile $B$ bağımsızdır."],"g":[{"h":"İki Yönlü Tabloda Koşul","s":"karsi | 40 öğrencide spor ve gözlük | Gözlüklü / Gözlüksüz / Toplam ; Spor yapan: 6 / 18 / 24 ; Yapmayan: 4 / 12 / 16 ; Toplam: 10 / 30 / 40"},{"h":"İlişkililik","s":"hazir | Koşullu olasılık ağacı | Koşullu olasılık ağacı"}]},{"c":"11/matematik","u":"u4","o":"k4","m":"## Terimi Doğrudan Bulmak\n$(x+y)^n$ açılımında baştan $(r+1)$. terim $\\binom{n}{r}x^{n-r}y^r$'dir. Üsler toplamı hep $n$, terim sayısı $n+1$'dir. **Katsayılar toplamı** için değişkenlere 1, **sabit terim** için 0 yazılır (polinom açılımında).\n\nEksiyi unutma: $(x-2)^5$ açılımında $y=-2$ alınır; çift sıradaki terimler negatif olur.","s":["Baştan $(r+1)$. terim: $\\binom{n}{r}x^{n-r}y^{r}$."],"g":[{"h":"Terimi Doğrudan Bulmak","s":"katman | Pascal üçgeni: her sayı üstündeki iki sayının toplamıdır | $n=0$: 1 ; $n=1$: 1 – 1 ; $n=2$: 1 – 2 – 1 ; $n=3$: 1 – 3 – 3 – 1 ; $n=4$: 1 – 4 – 6 – 4 – 1"}]},{"c":"11/matematik","u":"u4","o":"meb-nicel","m":"## Serpme Diyagramı ve Korelasyon\nHer nokta bir öğrenciyi gösterir. Noktalar soldan sağa yükseliyorsa ilişki **pozitif**, alçalıyorsa **negatif**, belirgin bir yön yoksa ilişki zayıftır. **Korelasyon katsayısı** $r$, $-1$ ile $1$ arasındadır; $|r|$ 1'e yaklaştıkça noktalar bir doğruya yaklaşır.\n## Bölgelere Göre Sayım Oranı\nOrtalama ya da ortancalardan geçen yatay ve düşey iki doğru düzlemi dört bölgeye ayırır. Sağ üst ile sol altta $a$, diğer iki bölgede $b$ nokta varsa $\\dfrac{a-b}{a+b}$ oranı ilişkinin yönü ve gücü için hızlı bir ölçüdür. 8 noktanın 7'si I. ve III. bölgedeyse oran $\\dfrac{7-1}{8}=0{,}75$ olur.\n## Korelasyon Neden Değildir\nDondurma satışı ile boğulma olayları birlikte artar; ikisini de artıran **sıcak hava**dır. Üçüncü değişkeni sormadan \"biri diğerine yol açıyor\" denmez. Tek bir aykırı nokta da $r$ değerini belirgin biçimde değiştirebilir.","q":[{"soru":"20 noktanın 16'sı I. ve III., 4'ü II. ve IV. bölgededir. Sayım oranını bulup yorumla.","cozum":"$\\dfrac{16-4}{20}=0{,}6$. Oran pozitif olduğu için değişkenler birlikte artma eğilimindedir; 1'e tam yakın olmadığından ilişki orta düzeydedir."}],"s":["$r$ yönü ve doğrusal ilişkinin gücünü verir; nedenselliği vermez.","Sayım oranı: (I. ve III. bölge − II. ve IV. bölge) / toplam."],"g":[{"h":"Serpme Diyagramı ve Korelasyon","s":"grafik | Çalışma süresi ile sınav notu | sacilim (1,45) (2,52) (3,50) (4,63) (5,68) (6,66) (7,80) (8,85) ; kesik y=5.7x+38 ; x: 0..9 ; y: 30..95 ; eksen çalışma (saat) , not"},{"h":"Serpme Diyagramı ve Korelasyon","s":"dogru | r değerinin yorumu | -1..1 ; nokta -1 tam negatif ; nokta 0 doğrusal ilişki yok ; nokta 1 tam pozitif"}]},{"c":"11/matematik","u":"u5","o":"k1","m":"## Bire Bir, Örten, Tek, Çift\n$f(x)=x^2$ gerçek sayılarda ne bire birdir ne de örtendir; tanım kümesi $[0,\\infty)$, değer kümesi $[0,\\infty)$ alınırsa ikisi de olur. Nitelik yalnız kurala değil, **kümelere** de bağlıdır.\n## Fonksiyonun İşareti\nGrafik $x$ ekseninin üstündeyken $f(x)>0$, altındayken $f(x)<0$'dır. Burada $(-1,3)$ aralığında negatif, dışında pozitiftir. İşaret ile artanlık farklı şeylerdir: $(-\\infty,-1)$ aralığında fonksiyon pozitif ama azalandır.","q":[{"soru":"$f(x)=x^3-x$ fonksiyonu tek mi, çift mi?","cozum":"$f(-x)=(-x)^3-(-x)=-x^3+x=-(x^3-x)=-f(x)$. Fonksiyon **tektir**; grafiği orijine göre simetriktir."}],"s":["Yatay doğru testi bire birliği, görüntü kümesi örtenliği gösterir.","İşaret grafiğin eksene göre yerini, artanlık yönünü anlatır."],"g":[{"h":"Bire Bir, Örten, Tek, Çift","s":"karsi | Fonksiyon nitelikleri | Tanım / Grafikte test ; Bire bir: farklı girdiler farklı çıktı verir / her yatay doğru en çok bir kez keser ; Örten: değer kümesinde boşta eleman kalmaz / görüntü kümesi = değer kümesi ; Çift: $f(-x)=f(x)$ / y eksenine göre simetrik ; Tek: $f(-x)=-f(x)$ / orijine göre simetrik"},{"h":"Fonksiyonun İşareti","s":"grafik | f(x) = x² − 2x − 3 | y=x^2-2x-3 ; x: -3..5 ; y: -5..8 ; nokta (-1,0) −1 ; nokta (3,0) 3 ; nokta (1,-4) tepe"}]},{"c":"11/matematik","u":"u5","o":"k2","m":"## Kalan Teoremini Kullanmak\n$P(x)=x^3-2x+5$ için $(x-1)$'e bölümden kalan $P(1)=4$'tür. $P(a)=0$ ise $(x-a)$ bir **çarpandır**. İkinci dereceden bir bölende kalan en çok birinci derecedendir ve $ax+b$ biçiminde aranır.\n\n$P(x)\\cdot Q(x)$'in derecesi derecelerin toplamıdır. Toplamada ise baş terimler birbirini götürebilir; derece küçülebilir.","s":["$P(a)=0 \\Leftrightarrow (x-a)$, $P(x)$'in çarpanıdır."],"g":[{"h":"Kalan Teoremini Kullanmak","s":"akis | $P(x)$'i $(x-a)$'ya bölünce kalan | Böleni sıfırla: $x-a=0$ > Kök: $x=a$ > Yerine yaz: $P(a)$ > Kalan: $P(a)$"}]},{"c":"11/matematik","u":"u5","o":"k3","m":"## Dönüşümü Adım Adım Çizmek\nParantez **içindeki** değişim yatay ve ters yönlü çalışır: $f(x-2)$ sağa 2 birim. **Dışındaki** değişim düşey ve doğrudan etkilidir: $+1$ yukarı 1 birim. $f(2x)$ grafiği yatayda yarıya sıkıştırır; $2f(x)$ düşeyde iki katına gerer.\n\nBirden çok dönüşümde önce germe ve yansıma, sonra öteleme uygulamak hatayı azaltır: $-f(x)+3$ önce yansır, sonra 3 yukarı çıkar.","s":["İçerideki $-a$ sağa, dışarıdaki $+b$ yukarı öteler."],"g":[{"h":"Dönüşümü Adım Adım Çizmek","s":"grafik | y = x² grafiğinden y = (x − 2)² + 1'e | kesik y=x^2 ; y=(x-2)^2+1 ; x: -3..5 ; y: -1..8 ; nokta (0,0) O ; nokta (2,1) (2, 1)"}]},{"c":"11/matematik","u":"u5","o":"k4","m":"## İşaret Tablosundan Çözüm Kümesine\n$x^2-x-6=(x-3)(x+2)$. Kökler $-2$ ve $3$; baş katsayı pozitif olduğundan **kökler arasında** ifade negatiftir. $\\le$ olduğu için uçlar dahildir. $\\Delta<0$ ise işaret hiç değişmez; ifade her yerde baş katsayının işaretini taşır.\n\nParabol ile doğru için ortak denklemde $\\Delta>0$ iki noktada kesişme, $\\Delta=0$ teğetlik, $\\Delta<0$ kesişmeme demektir.","s":["Kökler arasında işaret, baş katsayının işaretinin tersidir."],"g":[{"h":"İşaret Tablosundan Çözüm Kümesine","s":"dogru | $x^2-x-6\\le 0$ çözümü | -5..6 ; [-2, 3] çözüm"}]},{"c":"11/matematik","u":"u5","o":"ek164-009","m":"## Genliği ve Periyodu Grafikten Okumak\n$y=a\\sin(bx+c)+d$ için genlik $|a|$, periyot $\\dfrac{2\\pi}{|b|}$, orta çizgi $y=d$'dir. Görüntü kümesi $[d-|a|,\\,d+|a|]$ olur. Grafikten genlik okurken en büyük değeri değil, **en büyük ile en küçük farkının yarısını** al.","q":[{"soru":"En büyük değeri 7, en küçük değeri 1 olan sinüs grafiğinde genlik ve orta çizgi nedir?","cozum":"Genlik $\\dfrac{7-1}{2}=3$, orta çizgi $y=\\dfrac{7+1}{2}=4$'tür."}],"s":["Genlik = (en büyük − en küçük) / 2; periyot = $2\\pi/|b|$."],"g":[{"h":"Genliği ve Periyodu Grafikten Okumak","s":"grafik | y = 2 sin(2x) ile y = sin x | y=2sin(2x) ; y=sin(x) ; x: 0..6.4 ; y: -2.6..2.6 ; nokta (3.1416,0) π"}]},{"c":"11/matematik","u":"u6","o":"k1","m":"## Teğet ve Daire Dilimi\nDışındaki $P$ noktasından çizilen iki teğet parçası eşittir. $OP=5$, $r=3$ ise teğet $\\sqrt{5^2-3^2}=4$ birimdir.\n\nMerkez açısı $\\alpha$ olan dilim, dairenin $\\dfrac{\\alpha}{360}$'ıdır; yay $\\dfrac{\\alpha}{360}\\cdot2\\pi r$, alan $\\dfrac{\\alpha}{360}\\cdot\\pi r^2$ olur. İkisi arasındaki kısa bağ: alan $=\\dfrac{\\text{yay}\\cdot r}{2}$.","s":["Teğet–yarıçap dikliği, Pisagor uygulamasının kapısıdır."],"g":[{"h":"Teğet ve Daire Dilimi","s":"cizim | Teğet, değme noktasındaki yarıçapa diktir | cember 0,0 3 ; cizgi 0,0 3,0 ; cizgi 3,-3 3,5 ; kesik 0,0 3,4 ; dik 3,0 90 ; nokta 0,0 O ; nokta 3,4 P ; yazi 1.5,-0.4 r"}]},{"c":"11/matematik","u":"u6","o":"k2","m":"## Açınım ve Ölçek\nKenar $a$ ise yüzey alanı $6a^2$, hacim $a^3$, cisim köşegeni $a\\sqrt3$'tür. Kenar 2 katına çıkınca alan 4, hacim 8 katına çıkar. Bu yüzden büyük hayvanlar vücutlarına oranla daha az ısı kaybeder.\n\nDik prizmada her zaman: hacim = taban alanı · yükseklik; yanal alan = taban çevresi · yükseklik.","s":["Uzunluk $k$ kat ise alan $k^2$, hacim $k^3$ kat olur."],"g":[{"h":"Açınım ve Ölçek","s":"cizim | Küpün açınımı: 6 eş kare | cokgen 1,0 2,0 2,1 1,1 ; cokgen 0,1 1,1 1,2 0,2 ; cokgen 1,1 2,1 2,2 1,2 ; cokgen 2,1 3,1 3,2 2,2 ; cokgen 3,1 4,1 4,2 3,2 ; cokgen 1,2 2,2 2,3 1,3"}]},{"c":"11/matematik","u":"u6","o":"k3","m":"## Üç Yüksekliği Ayırmak\nKare piramitte $y^2=h^2+\\left(\\dfrac a2\\right)^2$ bağı vardır: $h$ cisim yüksekliği, $y$ yan yüz yüksekliğidir. **Hacimde** $h$, **yanal alanda** $y$ kullanılır.\n\n$a=6$, $h=4$ ise $y=5$; yanal alan $4\\cdot\\dfrac{6\\cdot5}{2}=60$, hacim $\\dfrac{36\\cdot4}{3}=48$ olur.","s":["Hacim $\\frac13$ taban · $h$; yanal alan yan yüz yüksekliğiyle bulunur."],"g":[{"h":"Üç Yüksekliği Ayırmak","s":"cizim | Kare piramitte yükseklik, yan yüz yüksekliği ve taban | cokgen 0,0 6,0 8,2 4,6.5 ; cizgi 6,0 4,6.5 ; kesik 0,0 2,2 8,2 ; kesik 2,2 4,6.5 ; kalin 4,1 4,6.5 ; kesik 4,1 7,1 ; cizgi 7,1 4,6.5 ; yazi 3.65,3.4 h ; yazi 6.1,3.4 y ; yazi 5.3,0.65 a/2"}]},{"c":"11/matematik","u":"u6","o":"k4","m":"## Hacimlerin Oranı\nYarıçapı $r$, yüksekliği $2r$ olan silindirin içine tam sığan küre silindirin $\\dfrac23$'ü, koni $\\dfrac13$'ü kadardır. Arşimet'in ünlü sonucu budur.\nKoni açılınca yarıçapı $l$, yayı $2\\pi r$ olan dilim çıkar; açısı $\\alpha=360^\\circ\\cdot\\dfrac{r}{l}$'dir.","s":["Aynı $r$ ve $h=2r$ için koni : küre : silindir = 1 : 2 : 3."],"g":[{"h":"Hacimlerin Oranı","s":"cubuk | Aynı r ve h = 2r için hacimler (koni = 1) | Koni=1 ; Küre=2 ; Silindir=3"},{"h":"Hacimlerin Oranı","s":"cizim | Koninin dik kesiti: r, h ve ana doğru l | cokgen -3,0 3,0 0,4 ; kesik 0,0 0,4 ; dik 0,0 0 ; yazi 1.4,-0.4 r ; yazi -0.35,1.7 h ; yazi 2,2.2 l"}]},{"c":"11/matematik","u":"meb-trigonometri","o":"k1","m":"## Yönlü Açı ve Esas Ölçü\n**Yönlü açı** saat yönünün tersine pozitif, saat yönünde negatiftir. **Esas ölçü**, açının $[0^\\circ,360^\\circ)$ aralığındaki karşılığıdır: $1000^\\circ=2\\cdot360^\\circ+280^\\circ$, esas ölçü $280^\\circ$. Negatifte tur eklenir: $-50^\\circ\\to310^\\circ$. Radyanda: $\\dfrac{17\\pi}{5}-2\\pi=\\dfrac{7\\pi}{5}$.\n$P$ noktasının birinci bileşeni kosinüs, ikincisi sinüstür. Bu yüzden ikisi de $[-1,1]$ aralığında kalır.","q":[{"soru":"$-790^\\circ$'nin esas ölçüsü kaç derecedir?","cozum":"$-790^\\circ+3\\cdot360^\\circ=290^\\circ$. Sonuç $0^\\circ$ ile $360^\\circ$ arasında olduğundan esas ölçü $290^\\circ$'dir."}],"s":["Esas ölçü, tam turlar atıldıktan sonra kalan $[0^\\circ,360^\\circ)$ açısıdır."],"g":[{"h":"Yönlü Açı ve Esas Ölçü","s":"cizim | Birim çemberde 60°: x = cos, y = sin | cember 0,0 1 ; cizgi -1.25,0 1.25,0 ; cizgi 0,-1.2 0,1.25 ; ok 0,0 0.5,0.866 ; kesik 0.5,0 0.5,0.866 ; aci 0,0 0.2 0 60 60° ; nokta 0.5,0.866 P(1/2, √3/2)"},{"h":"Yönlü Açı ve Esas Ölçü","s":"grafik | Açı büyürken P'nin yüksekliği: y = sin x, y = cos x | y=sin(x) ; y=cos(x) ; x: 0..6.4 ; y: -1.4..1.4"}]},{"c":"11/matematik","u":"meb-trigonometri","o":"k2","m":"## Dönme Dolap Modeli\nOrta yükseklik 12, genlik 10, periyot $\\dfrac{2\\pi}{\\pi/6}=12$ dakikadır. \"Yükseklik 17 m olduğunda\" sorusu $\\cos\\dfrac{\\pi t}{6}=-\\dfrac12$ denklemini verir: ilk turda $t=4$ ve $t=8$. Kesikli çizgi ile eğrinin **iki** kez kesişmesi, neden tek çözüm yazılmayacağını gösterir.","s":["Bir periyotta genellikle iki çözüm vardır; istenen aralıktaki hepsi yazılır."],"g":[{"h":"Dönme Dolap Modeli","s":"grafik | h(t) = 12 − 10 cos(πt/6): 12 dakikada bir tur | y=12-10cos(pi*x/6) ; x: 0..24 ; y: 0..24 ; nokta (6,22) en üst ; nokta (12,2) en alt ; kesik y=17 ; eksen süre (dk) , yükseklik (m) ; gizle"}]},{"c":"11/matematik","u":"meb-ustel-log","o":"k1","m":"## Üstel ile Logaritma: Simetrik Grafikler\nTers fonksiyonda girdi ile çıktı yer değiştirir. $2^x$'in tanım kümesi $\\mathbb R$, görüntü kümesi $(0,\\infty)$; logaritmanınki bunun tersidir. Taban $0<a<1$ ise üstel fonksiyon azalır: ilaç miktarının vücutta yarılanması böyledir.","s":["$a>1$ artan, $0<a<1$ azalan üstel fonksiyon verir."],"g":[{"h":"Üstel ile Logaritma: Simetrik Grafikler","s":"grafik | y = 2^x ile tersi, y = x doğrusuna göre simetriktir | y=2^x ; y=ln(x)/ln(2) @ 0.02..8 ; kesik y=x ; x: -4..8 ; y: -4..8 ; nokta (2,4) (2, 4) ; nokta (4,2) (4, 2)"}]},{"c":"11/matematik","u":"meb-ustel-log","o":"k2","m":"## Doğal Logaritma\nTabanı $e\\approx2{,}718$ olan logaritma **doğal logaritmadır**: $\\ln x=\\log_e x$. Sürekli büyüme $N(t)=N_0e^{kt}$ ile yazıldığında üsteki $t$, $\\ln$ alınarak indirilir.\n$\\ln1=0$, $\\ln e=1$. Logaritmanın içi **pozitif** olmalıdır; $\\ln(x-3)$ için $x>3$ gerekir.","q":[{"soru":"$\\ln(x-1)+\\ln(x+1)=\\ln 8$ denklemini çöz.","cozum":"$(x-1)(x+1)=8\\Rightarrow x^2=9$, $x=\\pm3$. Logaritmaların içi pozitif olmalı: $x>1$. Çözüm yalnız $x=3$'tür."}],"s":["$\\ln x$ tabanı $e$ olan logaritmadır; tanım için $x>0$ gerekir."],"g":[{"h":"Doğal Logaritma","s":"akis | $500e^{0{,}1t}=2000$ denkleminin çözümü | Yalnız bırak: $e^{0{,}1t}=4$ > ln al: $0{,}1t=\\ln 4$ > Hesapla: $t\\approx13{,}9$"},{"h":"Doğal Logaritma","s":"grafik | y = ln x | y=ln(x) @ 0.02..8 ; x: -1..8 ; y: -4..3 ; nokta (1,0) (1, 0) ; nokta (2.718,1) (e, 1)"}]},{"c":"11/matematik","u":"meb-fonksiyon","o":"k1","m":"## Bileşkenin Yolu\n$(g\\circ f)(3)=g(9)=11$ olduğundan sıra değişince sonuç değişir. Bileşkenin tanımlı olması için $g$'nin çıktısı $f$'nin tanım kümesinde olmalıdır: $f(x)=\\sqrt x$, $g(x)=x-4$ ise $f\\circ g$ yalnız $x\\ge4$ için tanımlıdır.","s":["Bileşkede sağdaki fonksiyon önce uygulanır."],"g":[{"h":"Bileşkenin Yolu","s":"akis | $(f\\circ g)(3)$, $g(x)=x+2$ ve $f(x)=x^2$ | Girdi: 3 > Önce g: $g(3)=5$ > Sonra f: $f(5)=25$ > Sonuç: 25"}]},{"c":"11/matematik","u":"meb-fonksiyon","o":"k2","m":"## İki Grafiği Toplamak\nAynı $x$ için yükseklikler toplanır: $f(2)=3$, $g(2)=1$, $(f+g)(2)=4$. İşlemler yalnız **ortak tanım kümesinde** yapılır; bölümde ayrıca paydanın sıfır olduğu noktalar çıkarılır.","s":["$f\\pm g$ ve $f\\cdot g$ ortak tanım kümesinde, $f/g$ ayrıca $g(x)\\ne0$ iken tanımlıdır."],"g":[{"h":"İki Grafiği Toplamak","s":"grafik | f, g ve f + g | y=x+1 ; y=-0.5x+2 ; y=0.5x+3 ; x: -2..6 ; y: -2..8 ; nokta (2,4) (2, 4)"},{"h":"İki Grafiği Toplamak","s":"venn | Tanım kümesi: $f(x)=\\sqrt{x}$, $g(x)=\\sqrt{5-x}$ | f: $x\\ge0$ ; g: $x\\le5$ ; ortak: $0\\le x\\le5$"}]},{"c":"11/matematik","u":"meb-nicelik","o":"k1","m":"## Tablodan Karar Vermek\nBirim fiyat $\\dfrac{24}{3}=8$ TL/kg, grafiğin eğimidir. \"3 al 2 öde\" kampanyasında grafik doğru olmaktan çıkar; orantı bozulur. Günlük hayatta orantı varsaymadan önce sabit ücret ya da indirim olup olmadığını sor.","s":["Birim fiyat, doğru orantı grafiğinin eğimidir."],"g":[{"h":"Tablodan Karar Vermek","s":"grafik | 3 kg'ı 24 TL olan ürün: ücret = 8 · kütle | y=8x ; x: 0..6 ; y: 0..50 ; nokta (3,24) (3, 24) ; eksen kütle (kg) , ücret (TL)"}]},{"c":"11/matematik","u":"meb-nicelik","o":"k2","m":"## Çarpım Sabitse\nHız 60'tan 80'e çıkınca süre 1 saat kısalır; 80'den 100'e çıkınca yalnız 0,6 saat kısalır. **Eşit artışlar eşit kazanç vermez**; ters orantının en önemli yorumu budur. Hız %25 artarsa süre $\\dfrac{1}{1{,}25}=0{,}8$ katına, yani %20 azalır.","s":["Ters orantıda biri $k$ katına çıkarsa diğeri $\\frac1k$ katına iner."],"g":[{"h":"Çarpım Sabitse","s":"grafik | 240 km'lik yol: süre = 240 / hız | y=240/x ; x: 20..120 ; y: 0..12 ; nokta (60,4) 60 km/sa ; nokta (80,3) 80 km/sa ; eksen hız (km/sa) , süre (sa)"}]},{"c":"11/matematik","u":"meb-nicelik","o":"k3","m":"## Hangi Model Ne Zaman?\nAylık 100 TL sabit ücreti ve kullanım başına 5 TL'si olan hizmette toplam ücret $5x+100$ (doğrusal), **kullanım başına ortalama** ücret $\\dfrac{5x+100}{x}=5+\\dfrac{100}{x}$ (rasyonel) olur. $x$ büyüdükçe ortalama 5'e yaklaşır, 5'e inmez.","s":["Ortalama maliyet modelleri çoğu zaman rasyoneldir."],"g":[{"h":"Hangi Model Ne Zaman?","s":"karsi | Tablodaki ipucu | Doğrusal / Rasyonel ; Sabit kalan: farklar / çarpım $x\\cdot y$ ; Grafik: doğru / hiperbol ; Örnek: abonelik + kullanım ücreti / kişi başı düşen kira"}]},{"c":"11/matematik","u":"meb-geometri","o":"k1","m":"## Yamuğun Alanı Neden Böyle?\nAynı yamuktan bir tane daha ters çevrilip eklenirse tabanı $a+c$ olan paralelkenar oluşur; yamuk bunun yarısıdır: $\\dfrac{(a+c)h}{2}$. Yani alan, **orta taban ile yüksekliğin çarpımıdır**. Eğik kenar yükseklik değildir; soruda verilse de formüle yazılmaz.","s":["Yamuk alanı = orta taban · yükseklik."],"g":[{"h":"Yamuğun Alanı Neden Böyle?","s":"cizim | Yamuk: orta taban ve yükseklik | cokgen 0,0 8,0 6,3 2,3 ; kesik 1,1.5 7,1.5 ; kesik 2,0 2,3 ; yazi 4,-0.4 a ; yazi 4,3.4 c ; yazi 4,1.85 (a + c)/2 ; yazi 2.35,0.7 h"}]},{"c":"11/matematik","u":"meb-geometri","o":"k2","m":"## Döşeme Sorusu\nTek tür düzgün çokgenle boşluksuz döşeme için iç açı $360$'ı tam bölmelidir: yalnız **üçgen, kare ve altıgen** uygundur. Beşgende $360:108$ tam sayı değildir. Dış açılar toplamı kenar sayısından bağımsız $360^\\circ$ olduğundan bir dış açı $\\dfrac{360^\\circ}{n}$ ile hızlı bulunur.","s":["Bir dış açı $360^\\circ/n$; iç açı bunun bütünleridir."],"g":[{"h":"Döşeme Sorusu","s":"cubuk | Düzgün çokgenlerde bir iç açı (derece) | Üçgen=60 ; Kare=90 ; Beşgen=108 ; Altıgen=120 ; Sekizgen=135"}]},{"c":"11/matematik","u":"meb-veri","o":"k1","m":"## Araştırmanın Beş Adımı\nKesikli doğru **eğilim çizgisidir**; veri aralığının dışına uzatılarak yapılan tahmin güvenilir değildir. Örneklem küçükse ya da tek sınıftan alınmışsa sonuç bütün öğrencilere genellenmez.","s":["Eğilim çizgisi yalnız verinin bulunduğu aralıkta güvenle kullanılır."],"g":[{"h":"Araştırmanın Beş Adımı","s":"dongu | İstatistiksel araştırma döngüsü | Soruyu kur > Veri topla > Grafikle göster > Yorumla > Yeni soru sor"},{"h":"Araştırmanın Beş Adımı","s":"grafik | Negatif ilişki: ekran süresi ve uyku | sacilim (1,8.6) (2,8.4) (3,7.9) (4,7.6) (5,6.9) (6,6.8) (7,6.1) ; kesik y=-0.42x+9.15 ; x: 0..8 ; y: 5..10 ; eksen ekran süresi (sa) , uyku (sa)"}]}],b=0;A.forEach(function(a){var units=App.data.content[a.c],u=units.find(function(x){return x.id===a.u;});if(!u){u={id:a.u,name:a.n,outcomes:[]};if(a.b)units.splice(b++,0,u);else units.push(u);}if(!a.o)return;var o=u.outcomes.find(function(x){return x.id===a.o;});if(!o){o={id:a.o,code:a.k,title:a.t,content:{anlatim:"",ornekler:[],ozet:[]}};if(!a.k)delete o.code;u.outcomes.push(o);}var c=o.content;if(a.m)c.anlatim=(c.anlatim?c.anlatim.replace(/\s+$/,"")+"\n\n":"")+a.m;c.ornekler=(c.ornekler||[]).concat(a.q||[]);c.ozet=(c.ozet||[]).concat(a.s||[]);if(a.g)c.gorseller=a.g;});})();
