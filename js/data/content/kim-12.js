/* =========================================================
   12. Sınıf Kimya — detaylı konu anlatım notları
   Kaynak: kullanıcının verdiği "Kimya 12 Detaylı Konu Anlatım Notları" (4 ünite).
   Kaynak notlar kısa özetler hâlinde olduğu için her ünite ders kitabı düzeyinde genişletildi (yükseltgenme basamağı kuralları, yarı tepkime denkleştirme örneği, elektrot potansiyeli ve Faraday hesapları, hibritleşme ve VSEPR tabloları, IUPAC adlandırma, fonksiyonel grup tablosu).
   Üretici: tools/gen9/ (bu dosyayı elle değil, üreticiden düzenleyin).

   Biçim (curriculum-data.js ile aynı):
     ünite   { id, name, outcomes: [...] }
     kazanım { id, code, title, content: { anlatim, ornekler, ozet } }
   ========================================================= */
App.data.content = App.data.content || {};
App.data.content["12/kimya"] = [
 {
  "id": "u1",
  "name": {
   "tr": "1. Ünite: Kimya ve Elektrik",
   "en": "Unit 1: Chemistry and Electricity"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "1.1",
    "title": {
     "tr": "Redoks tepkimeleri ve denkleştirme",
     "en": "Redox reactions and balancing"
    },
    "content": {
     "anlatim": "# Temel Kavramlar\n\n| Kavram | Tanım |\n|---|---|\n| **Yükseltgenme** | **Elektron kaybı**; yükseltgenme basamağı **artar** |\n| **İndirgenme** | **Elektron kazanma**; basamak **azalır** |\n| **İndirgen** | Kendisi **yükseltgenen**, karşısındakini indirgeyen madde |\n| **Yükseltgen** | Kendisi **indirgenen**, karşısındakini yükseltgeyen madde |\n\n> Elektron alışverişi aynı anda olur: verilen elektron sayısı = alınan elektron sayısı.\n\n# Yükseltgenme Basamağı Kuralları\n\n- Element hâlinde: **0** ($Na$, $O_2$, $Fe$).\n- Tek atomlu iyonda iyon yükü ($Na^+$: +1).\n- Bileşikte: **H +1** (metal hidrürlerde −1), **O −2** (peroksitlerde −1), **1A +1**, **2A +2**, **F −1**.\n- Nötr bileşikte toplam **0**, çok atomlu iyonda toplam **iyon yükü**.\n\n**Örnek:** $KMnO_4$ → $+1 + x + 4(-2) = 0 \\Rightarrow Mn = +7$.\n\n# Denkleştirme (Yarı Tepkime Yöntemi)\n\n1. Yükseltgenme ve indirgenme yarı tepkimelerini yaz.\n2. O ve H dışındaki atomları denkleştir.\n3. **Asidik ortamda:** O için **H₂O**, H için **H⁺** ekle. **Bazik ortamda:** önce asidik gibi denkleştir, sonra H⁺ sayısı kadar **OH⁻** ekleyerek H₂O'ya çevir.\n4. Yükleri **elektron** ile eşitle.\n5. Verilen ve alınan elektron sayılarını eşitleyip yarı tepkimeleri topla.\n\n**Örnek (asidik):** $MnO_4^- + Fe^{2+} \\to Mn^{2+} + Fe^{3+}$\n- İndirgenme: $MnO_4^- + 8H^+ + 5e^- \\to Mn^{2+} + 4H_2O$\n- Yükseltgenme: $5Fe^{2+} \\to 5Fe^{3+} + 5e^-$\n- Toplam: $MnO_4^- + 8H^+ + 5Fe^{2+} \\to Mn^{2+} + 5Fe^{3+} + 4H_2O$",
     "ornekler": [
      {
       "soru": "$Zn + Cu^{2+} \\to Zn^{2+} + Cu$ tepkimesinde indirgen ve yükseltgen hangisidir?",
       "cozum": "$Zn$ elektron verir (0 → +2): **yükseltgenir, indirgendir**. $Cu^{2+}$ elektron alır (+2 → 0): **indirgenir, yükseltgendir**."
      }
     ],
     "ozet": [
      "Yükseltgenme e⁻ kaybı, indirgenme e⁻ kazancı.",
      "İndirgen kendisi yükseltgenir.",
      "Asidik ortamda H₂O ve H⁺ ile denkleştir."
     ]
    }
   },
   {
    "id": "k2",
    "code": "1.2",
    "title": {
     "tr": "Elektrokimyasal hücreler ve elektrot potansiyelleri",
     "en": "Electrochemical cells and electrode potentials"
    },
    "content": {
     "anlatim": "# Galvanik (Volta) Hücre\n\n**Kendiliğinden** yürüyen redoks tepkimesiyle **kimyasal enerji → elektrik enerjisi**.\n- **Anot:** **Yükseltgenme**, **(−)** kutup, kütlesi azalır.\n- **Katot:** **İndirgenme**, **(+)** kutup, kütlesi artar.\n- Elektronlar dış devrede **anottan katoda** akar.\n- **Tuz köprüsü:** İyon akışıyla yük dengesini sağlar; anyonlar anoda, katyonlar katoda gider.\n\n**Daniell pili:** $Zn | Zn^{2+} || Cu^{2+} | Cu$ — $Zn$ anot, $Cu$ katot, $E^\\circ = 1{,}10$ V.\n\n# Standart Elektrot Potansiyeli\n\n- Referans: **Standart hidrojen elektrodu (SHE)** → $E^\\circ = 0{,}00$ V (25 °C, 1 M, 1 atm).\n- **İndirgenme potansiyeli** büyük olan **katot** olur.\n$$E^\\circ_{hücre} = E^\\circ_{katot} - E^\\circ_{anot} \\quad (\\text{indirgenme potansiyelleriyle})$$\n- $E^\\circ_{hücre} > 0$ → tepkime **istemli** (kendiliğinden).\n- Aktif metaller (Li, K, Na, Zn) kolay yükseltgenir; soy metaller (Cu, Ag, Au) zor.\n\n# Nernst Denklemi (Derişimin Etkisi)\n\n$$E = E^\\circ - \\frac{0{,}0592}{n}\\log Q$$\n**Derişim pili:** Aynı elektrotlar, farklı derişimler; seyreltik taraf **anot**. Derişimler eşitlenince pil biter.\n\n# Elektrolitik Hücre\n\n**Dış akımla** istemsiz tepkimenin yürütülmesi: **elektrik → kimyasal enerji**.\n- **Anot (+):** yükseltgenme. **Katot (−):** indirgenme.\n- Örnekler: suyun elektrolizi, eriyik NaCl'den Na eldesi, **metal kaplama**, alüminyum üretimi, bakır saflaştırma.",
     "ornekler": [
      {
       "soru": "$E^\\circ(Ag^+/Ag) = +0{,}80$ V, $E^\\circ(Zn^{2+}/Zn) = -0{,}76$ V. Bu iki yarı hücreden oluşan pilin anodu, katodu ve potansiyeli nedir?",
       "cozum": "İndirgenme potansiyeli büyük olan $Ag$ **katot**, $Zn$ **anot**. $E^\\circ = 0{,}80 - (-0{,}76) = 1{,}56$ V."
      }
     ],
     "ozet": [
      "Galvanik: istemli, anot (−) yükseltgenme.",
      "$E^\\circ_{hücre}=E^\\circ_{katot}-E^\\circ_{anot}$; pozitifse istemli.",
      "Elektrolitik: dış akım, anot (+)."
     ]
    }
   },
   {
    "id": "k3",
    "code": "1.3",
    "title": {
     "tr": "Piller, elektroliz ve Faraday yasaları; korozyon",
     "en": "Batteries, electrolysis, Faraday's laws; corrosion"
    },
    "content": {
     "anlatim": "# Günlük Hayatta Piller\n\n| Pil | Özellik |\n|---|---|\n| **Kuru (Leclanché) pil** | Zn anot, MnO₂/C katot; şarj edilemez |\n| **Alkali pil** | Bazik elektrolit, daha uzun ömür |\n| **Kurşun–asit akü** | Araçlarda; **şarj edilebilir** (Pb, PbO₂, H₂SO₄) |\n| **Lityum-iyon** | Telefon, bilgisayar, elektrikli araç; hafif, yüksek enerji yoğunluğu |\n| **Yakıt pili** | $H_2 + O_2 \\to H_2O$; sürekli yakıt beslemesi, atığı yalnızca su |\n\n# Faraday Yasaları\n\n1 mol elektronun yükü: **1 Faraday ≈ 96 500 C**.\n$$Q = I \\cdot t \\qquad n_e = \\frac{Q}{F} \\qquad m = \\frac{I\\,t\\,M_A}{n\\,F}$$\n($n$: iyonun yükü / aktarılan elektron sayısı, $M_A$: mol kütlesi)\n- Seri bağlı kaplarda **her kaptan geçen elektron sayısı aynıdır**.\n\n**Örnek:** $Cu^{2+}$ çözeltisinden 2 A akım 9650 s geçerse:\n$n_e = \\dfrac{2 \\cdot 9650}{96500} = 0{,}2$ mol e⁻ → $Cu$: $0{,}1$ mol $= 6{,}4$ g.\n\n# Korozyon\n\nMetallerin çevreyle (O₂, su) **elektrokimyasal** tepkimesiyle aşınması. Demirin paslanması:\n- Anot bölgede: $Fe \\to Fe^{2+} + 2e^-$\n- Katot bölgede: $O_2 + 2H_2O + 4e^- \\to 4OH^-$\n- Sonuç: $Fe_2O_3 \\cdot xH_2O$ (pas). Tuzlu su ve nem paslanmayı **hızlandırır**.\n\n**Korunma yöntemleri:**\n- **Boya, yağ, plastik kaplama** (yüzeyi yalıtma)\n- **Galvanizleme** (çinko kaplama) ve **katodik koruma (kurban anot)**: daha aktif metal (Zn, Mg) yükseltgenir, demiri korur — gemi gövdeleri, boru hatları.\n- **Alaşım** (paslanmaz çelik: Cr, Ni)\n- **Pasivasyon** (alüminyumun oksit tabakası)",
     "ornekler": [
      {
       "soru": "Gemi gövdelerine magnezyum ya da çinko blokların bağlanmasının nedeni nedir?",
       "cozum": "**Katodik koruma (kurban anot):** Mg ve Zn demirden **daha aktif** olduğu için onlar **yükseltgenir** (aşınır); demir katot olur ve paslanmaz. Bloklar zamanla yenilenir."
      }
     ],
     "ozet": [
      "Lityum-iyon, kurşun-asit şarj edilebilir; yakıt pili su üretir.",
      "Faraday: $m=\\frac{ItM_A}{nF}$, 1 F ≈ 96 500 C.",
      "Korozyon elektrokimyasal; galvanizleme ve kurban anot."
     ]
    }
   },
   {
    "id": "k4",
    "code": "1.4",
    "title": {
     "tr": "Derişim pilleri, Nernst denklemi ve pilin potansiyeline etki eden faktörler",
     "en": "Concentration cells, the Nernst equation and factors affecting cell potential"
    },
    "content": {
     "anlatim": "# Standart Pil Potansiyeli\n\n$$E^\\circ_{pil} = E^\\circ_{indirgenme(katot)} - E^\\circ_{indirgenme(anot)}$$\n$E^\\circ_{pil} > 0$ ise pil **kendiliğinden** çalışır.\n\n# Nernst Denklemi (25 °C)\n\n$$E_{pil} = E^\\circ_{pil} - \\frac{0{,}059}{n}\\log Q$$\n$n$: aktarılan elektron sayısı, $Q$: tepkime oranı ([ürün]/[girdi], katı ve sıvılar yazılmaz).\n- **Ürün derişimi artarsa** ($Q$ büyür) potansiyel **azalır**.\n- **Girdi (katottaki iyon) derişimi artarsa** potansiyel **artar**.\n- Pil çalıştıkça $Q$ artar, $E$ azalır; **dengede $E = 0$** (pil biter).\n- Elektrot **yüzey alanı ve kütlesi** potansiyeli **değiştirmez** (yalnız akım süresini/miktarını etkiler).\n\n# Derişim Pili\n\nAynı metal, **farklı derişimde** iyon çözeltileri: $E^\\circ = 0$\n$$E = \\frac{0{,}059}{n}\\log\\frac{[\\text{derişik}]}{[\\text{seyreltik}]}$$\n- **Derişik** çözeltideki elektrot **katot** (iyon indirgenir, derişim azalır).\n- **Seyreltik** çözeltideki elektrot **anot** (metal yükseltgenir, derişim artar).\n- Derişimler eşitlenince pil durur.",
     "ornekler": [
      {
       "soru": "$Cu\\,|\\,Cu^{2+}(0{,}01\\,M)\\,||\\,Cu^{2+}(1\\,M)\\,|\\,Cu$ derişim pilinin potansiyeli kaç V'tur?",
       "cozum": "$E = \\frac{0{,}059}{2}\\log\\frac{1}{0{,}01} = 0{,}0295\\cdot2 = 0{,}059$ V."
      },
      {
       "soru": "$Zn + Cu^{2+} \\to Zn^{2+} + Cu$ pilinde $Zn^{2+}$ derişimi artırılırsa potansiyel nasıl değişir?",
       "cozum": "$Zn^{2+}$ **üründür**; derişimi artınca $Q$ artar, $E_{pil}$ **azalır**."
      }
     ],
     "ozet": [
      "$E = E^\\circ - \\frac{0{,}059}{n}\\log Q$.",
      "Ürün derişimi artınca potansiyel azalır; dengede E = 0.",
      "Derişim pilinde derişik taraf katottur."
     ]
    }
   }
  ]
 },
 {
  "id": "u2",
  "name": {
   "tr": "2. Ünite: Karbon Kimyasına Giriş",
   "en": "Unit 2: Introduction to Carbon Chemistry"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "2.1",
    "title": {
     "tr": "Organik bileşikler, hibritleşme ve molekül geometrisi",
     "en": "Organic compounds, hybridization and molecular geometry"
    },
    "content": {
     "anlatim": "# Organik ve İnorganik Bileşikler\n\n**Wöhler (1828)** inorganik maddeden **üre** sentezleyerek \"yaşam gücü\" kuramını çürüttü. **Organik bileşik:** Karbonun genellikle H, O, N, S, halojenlerle oluşturduğu bileşikler (CO, CO₂, karbonatlar, siyanürler hariç).\n\n| Organik | İnorganik |\n|---|---|\n| Kovalent bağlı | Çoğu iyonik |\n| Erime-kaynama noktası düşük | Yüksek |\n| Çoğu suda az çözünür, organik çözücülerde çözünür | Çoğu suda çözünür |\n| Yanıcıdır | Genellikle yanmaz |\n| İzomeri yaygın | İzomeri az |\n\n# Karbonun Özellikleri\n\n- 4 değerlik elektronu → **4 kovalent bağ**.\n- **Katenasyon:** Karbon atomlarının birbirine bağlanarak düz, dallı ve halkalı uzun zincirler oluşturması.\n- Tekli, ikili, üçlü bağ yapabilmesi; **allotroplar**: elmas, grafit, grafen, fulleren.\n\n# Hibritleşme\n\n| Hibrit | Bağ durumu | Geometri | Bağ açısı | Örnek |\n|---|---|---|---|---|\n| **sp³** | 4 tekli bağ | **Düzgün dörtyüzlü** | 109,5° | $CH_4$ |\n| **sp²** | 1 ikili + 2 tekli | **Düzlem üçgen** | 120° | $C_2H_4$ |\n| **sp** | 1 üçlü + 1 tekli ya da 2 ikili | **Doğrusal** | 180° | $C_2H_2$ |\n\n**σ (sigma) bağı:** Uç uca örtüşme; her bağda **bir** tane. **π (pi) bağı:** Yan yana örtüşme; ikili bağda 1, üçlü bağda 2.\n\n# Lewis Yapıları ve VSEPR\n\n**VSEPR:** Merkez atom çevresindeki elektron grupları (bağ ve **ortaklanmamış çift**) birbirini **iterek** en uzak konumlara yerleşir.\n| Molekül | Bağ / ortaklanmamış çift | Geometri |\n|---|---|---|\n| $CH_4$ | 4 / 0 | Düzgün dörtyüzlü |\n| $NH_3$ | 3 / 1 | **Üçgen piramit** (107°) |\n| $H_2O$ | 2 / 2 | **Kırık doğru (açısal)** (104,5°) |\n| $BF_3$ | 3 / 0 | Düzlem üçgen |\n| $CO_2$ | 2 (ikili) / 0 | Doğrusal |\n\nOrtaklanmamış çiftler daha fazla iter → bağ açıları küçülür.",
     "ornekler": [
      {
       "soru": "$CH_2 = CH - C \\equiv CH$ molekülündeki karbonların hibritleşmesi ve toplam σ, π bağ sayısı nedir?",
       "cozum": "İkili bağlı iki C: **sp²**; üçlü bağlı iki C: **sp**. Bağlar: C=C (1σ+1π), C–C (1σ), C≡C (1σ+2π), 4 C–H (4σ) → **7 σ, 3 π**."
      }
     ],
     "ozet": [
      "Wöhler üre sentezi; karbon 4 bağ ve katenasyon.",
      "sp³ 109,5°, sp² 120°, sp 180°.",
      "VSEPR: NH₃ üçgen piramit, H₂O kırık doğru."
     ]
    }
   },
   {
    "id": "k2",
    "code": "2.2",
    "title": {
     "tr": "Organik bileşiklerde izomeri",
     "en": "Isomerism in organic compounds"
    },
    "content": {
     "anlatim": "# İzomer Nedir?\n\n**Kapalı formülü aynı**, **yapısı (ya da uzaydaki düzeni) farklı** bileşiklerdir; fiziksel/kimyasal özellikleri farklıdır.\n\n# Yapı (Konstitüsyon) İzomerliği\n\n| Tür | Örnek ($C_4H_{10}$, $C_2H_6O$ …) |\n|---|---|\n| **Zincir izomerliği** | Bütan – 2-metilpropan (izobütan) |\n| **Konum izomerliği** | 1-propanol – 2-propanol; 1-büten – 2-büten |\n| **Fonksiyonel grup izomerliği** | Etanol ($CH_3CH_2OH$) – dimetil eter ($CH_3OCH_3$) · aldehit – keton · karboksilik asit – ester |\n\n- **Dallanma arttıkça** kaynama noktası **düşer** (temas yüzeyi azalır): n-pentan > izopentan > neopentan.\n\n# Stereoizomerlik (uzay izomerliği)\n\n- **Geometrik (cis–trans):** $C=C$ çift bağının **her iki karbonunda farklı** gruplar bulunmalı.\n  - **cis:** aynı gruplar aynı tarafta (genelde polar, kaynama noktası yüksek)\n  - **trans:** karşı taraflarda (simetrik, erime noktası yüksek)\n  - Örnek: cis- ve trans-2-büten. 1-büten geometrik izomer **göstermez**.\n- **Optik izomerlik:** Dört farklı grup taşıyan **kiral karbon**; ayna görüntüsü üst üste çakışmayan iki form (**enantiyomer**). Polarize ışığı zıt yönlerde çevirir. Örnek: laktik asit, aminoasitler (alanin).",
     "ornekler": [
      {
       "soru": "$C_3H_8O$ formülüne sahip kaç alkol ve kaç eter yazılabilir?",
       "cozum": "Alkoller: 1-propanol, 2-propanol (**2**). Eter: etil metil eter $CH_3OCH_2CH_3$ (**1**). Toplam 3 yapı izomeri."
      },
      {
       "soru": "$CH_3-CH=CH-CH_3$ ve $CH_2=CH-CH_2-CH_3$ bileşiklerinden hangisi cis–trans izomerliği gösterir?",
       "cozum": "**2-büten** ($CH_3CH=CHCH_3$): çift bağın her iki karbonunda farklı gruplar (H ve $CH_3$) var. 1-bütende bir karbonda iki H vardır, göstermez."
      }
     ],
     "ozet": [
      "İzomer: aynı kapalı formül, farklı yapı.",
      "Yapı izomerliği: zincir, konum, fonksiyonel grup.",
      "Cis–trans için çift bağın iki karbonunda farklı gruplar; kiral karbon optik izomerlik."
     ]
    }
   }
  ]
 },
 {
  "id": "u3",
  "name": {
   "tr": "3. Ünite: Organik Bileşikler",
   "en": "Unit 3: Organic Compounds"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "3.1",
    "title": {
     "tr": "Hidrokarbonlar ve IUPAC adlandırma",
     "en": "Hydrocarbons and IUPAC nomenclature"
    },
    "content": {
     "anlatim": "# Hidrokarbonlar (yalnızca C ve H)\n\n| Sınıf | Genel formül | Bağ | Hibrit | Örnek |\n|---|---|---|---|---|\n| **Alkanlar** | $C_nH_{2n+2}$ | Tekli | sp³ | Metan, propan, bütan (LPG) |\n| **Alkenler** | $C_nH_{2n}$ | Bir ikili | sp² | Eten (etilen) — polietilen, meyve olgunlaştırma |\n| **Alkinler** | $C_nH_{2n-2}$ | Bir üçlü | sp | Etin (asetilen) — kaynak alevi |\n| **Sikloalkanlar** | $C_nH_{2n}$ | Halkalı, tekli | sp³ | Siklohekzan |\n| **Aromatikler** | — | Benzen halkası (rezonans) | sp² | Benzen, toluen, naftalin |\n\n**Kök adları:** 1 met, 2 et, 3 prop, 4 büt, 5 pent, 6 heks, 7 hept, 8 okt, 9 non, 10 dek.\n\n# IUPAC Adlandırma Kuralları\n\n1. **En uzun karbon zincirini** (ana zincir) bul; alken/alkinde ikili/üçlü bağı içermeli.\n2. Zinciri, **dallanma** (ya da çoklu bağ) **en küçük numarayı** alacak uçtan numaralandır.\n3. Dalların yerini ve adını yaz (**metil, etil**…); aynı daldan birden fazlaysa **di-, tri-**.\n4. Dalları **alfabetik** sıraya koy, ana zincir adıyla bitir.\n\n**Örnek:** $CH_3-CH(CH_3)-CH_2-CH_3$ → **2-metilbütan**. $CH_2=CH-CH_2-CH_3$ → **1-büten**.\n\n# İzomeri\n\nAynı kapalı formül, farklı yapı:\n- **Yapı izomerleri:** Zincir (bütan / 2-metilpropan), konum (1-büten / 2-büten), fonksiyonel grup izomerleri (etanol / dimetil eter).\n- **Geometrik (cis–trans) izomeri:** İkili bağın iki karbonunda farklı gruplar varsa.\n\n# Özellikler ve Tepkimeler\n\n- Alkanlar: **yanma**, **halojenlenme** (yer değiştirme); doymuş, az aktif.\n- Alkenler ve alkinler: **katılma** tepkimeleri (H₂, Br₂, HCl); **polimerleşme** (eten → polietilen). Brom suyunu renksizleştirir.\n- Karbon sayısı arttıkça kaynama noktası **artar**; dallanma kaynama noktasını **düşürür**.",
     "ornekler": [
      {
       "soru": "$C_5H_{12}$ formülüne sahip kaç yapı izomeri vardır? Adlandırınız.",
       "cozum": "**3** izomer: n-pentan, **2-metilbütan**, **2,2-dimetilpropan**."
      }
     ],
     "ozet": [
      "Alkan $C_nH_{2n+2}$, alken $C_nH_{2n}$, alkin $C_nH_{2n-2}$.",
      "IUPAC: en uzun zincir, en küçük numara, alfabetik dallar.",
      "Doymamışlar katılma ve polimerleşme yapar."
     ]
    }
   },
   {
    "id": "k2",
    "code": "3.2",
    "title": {
     "tr": "Fonksiyonel gruplar: alkol, eter, aldehit, keton, karboksilik asit, ester",
     "en": "Functional groups"
    },
    "content": {
     "anlatim": "# Fonksiyonel Gruplar\n\n| Sınıf | Grup | Genel yapı | Ad eki | Örnek ve kullanım |\n|---|---|---|---|---|\n| **Alkol** | –OH | R–OH | **-ol** | **Etanol** (dezenfektan, yakıt), metanol (zehirli), gliserol |\n| **Eter** | –O– | R–O–R' | **eter** | Dietil eter (çözücü, eski anestezik) |\n| **Aldehit** | –CHO | R–CHO | **-al** | **Metanal (formaldehit)** – formalin, etanal |\n| **Keton** | –CO– | R–CO–R' | **-on** | **Propanon (aseton)** – çözücü, oje çıkarıcı |\n| **Karboksilik asit** | –COOH | R–COOH | **-oik asit** | **Etanoik asit (asetik asit)** – sirke; metanoik asit (karınca asidi) |\n| **Ester** | –COO– | R–COO–R' | **-oat** | Meyve kokuları, parfüm, yağlar |\n| **Amin** | –NH₂ | R–NH₂ | **-amin** | Metilamin |\n\n# Önemli Özellikler\n\n- **Alkoller:** Hidrojen bağı yaptıkları için kaynama noktaları benzer kütleli hidrokarbonlardan **yüksektir**; küçük alkoller suda iyi çözünür. Yükseltgenme: **birincil alkol → aldehit → karboksilik asit**; ikincil alkol → **keton**; üçüncül alkol yükseltgenmez.\n- **Karboksilik asitler:** **Zayıf asit**; bazlarla tuz oluşturur.\n- **Esterleşme:** $$\\text{Karboksilik asit} + \\text{alkol} \\rightleftharpoons \\text{ester} + H_2O$$ (H₂SO₄ katalizör). Örnek: asetik asit + etanol → **etil asetat**.\n- **Sabunlaşma:** Yağların (gliserol esterleri) NaOH/KOH ile hidrolizi → **sabun** + gliserol.\n\n# Kullanım Alanları\n\nYakıtlar (etanol, biyodizel), çözücüler (aseton, eter), **polimerler** (PE, PVC, PET, naylon), **ilaçlar** (aspirin: asetilsalisilik asit), gıda katkıları (aroma esterleri, sitrik asit), kozmetik.",
     "ornekler": [
      {
       "soru": "Etanol yükseltgendiğinde sırasıyla hangi bileşikler oluşur?",
       "cozum": "Etanol ($CH_3CH_2OH$, birincil alkol) → **etanal** ($CH_3CHO$, aldehit) → **etanoik asit** ($CH_3COOH$, karboksilik asit; sirke)."
      }
     ],
     "ozet": [
      "Ekler: -ol alkol, -al aldehit, -on keton, -oik asit, -oat ester.",
      "Birincil alkol → aldehit → asit; ikincil → keton.",
      "Esterleşme: asit + alkol → ester + su; sabunlaşma."
     ]
    }
   },
   {
    "id": "k3",
    "code": "3.3",
    "title": {
     "tr": "Aromatik bileşikler: benzen ve türevleri",
     "en": "Aromatic compounds: benzene and its derivatives"
    },
    "content": {
     "anlatim": "# Benzenin Yapısı\n\n- Formülü $C_6H_6$; altı karbonlu **düzlemsel halka**.\n- Tüm C atomları $sp^2$ hibritleşmiştir; bağ açıları $120^\\circ$.\n- **Rezonans (delokalize π elektronları):** Tüm C–C bağ uzunlukları **eşittir** (tekli ile çiftli arası). Kekulé yapıları arasında hızlı geçiş değil, **tek bir ortalama yapı** vardır.\n- Bu kararlılık yüzünden benzen **katılma** değil **yer değiştirme (sübstitüsyon)** tepkimesi verir.\n\n# Önemli Türevler\n\n| Bileşik | Formül/grup | Kullanım |\n|---|---|---|\n| **Toluen** | $C_6H_5CH_3$ | Çözücü, TNT hammaddesi |\n| **Fenol** | $C_6H_5OH$ | Zayıf asit, dezenfektan, reçine |\n| **Anilin** | $C_6H_5NH_2$ | Boya sanayisi |\n| **Benzoik asit** | $C_6H_5COOH$ | Gıda koruyucu (E210) |\n| **Naftalin** | İki kaynaşmış halka | Güve kovucu |\n\n# Disübstitüe Benzenlerde Konum\n\n- **orto (o-):** 1,2 · **meta (m-):** 1,3 · **para (p-):** 1,4\n- Örnek: p-diklorobenzen, o-ksilen.\n\n# Tepkimeler\n\nHalojenleme ($FeBr_3$ katalizör), nitrolama ($HNO_3/H_2SO_4$), alkilleme (Friedel–Crafts). Ürünlerde aromatik halka **korunur**.",
     "ornekler": [
      {
       "soru": "Benzenin $C=C$ çift bağı içermesine rağmen bromlu suyu renksizleştirmemesinin nedeni nedir?",
       "cozum": "π elektronları halka üzerinde **delokalizedir** (rezonans); bu kararlılık katılma tepkimesini engeller. Benzen ancak **katalizörlü yer değiştirme** tepkimesi verir."
      },
      {
       "soru": "Bir benzen halkasında iki $Cl$ atomu 1. ve 4. karbonlarda ise bileşiğin adı nedir?",
       "cozum": "1,4-diklorobenzen = **p-diklorobenzen** (para konumu)."
      }
     ],
     "ozet": [
      "Benzen: $sp^2$, düzlemsel, rezonans; bağ uzunlukları eşit.",
      "Benzen katılma değil yer değiştirme tepkimesi verir.",
      "orto 1,2 · meta 1,3 · para 1,4."
     ]
    }
   },
   {
    "id": "k4",
    "code": "3.4",
    "title": {
     "tr": "Organik tepkime türleri",
     "en": "Types of organic reactions"
    },
    "content": {
     "anlatim": "# Tepkime Türleri\n\n| Tür | Açıklama | Örnek |\n|---|---|---|\n| **Yanma** | $O_2$ ile tam yanma → $CO_2 + H_2O$ | $CH_4 + 2O_2 \\to CO_2 + 2H_2O$ |\n| **Katılma (adisyon)** | Çift/üçlü bağa atom eklenir | $CH_2{=}CH_2 + H_2 \\to CH_3CH_3$ |\n| **Yer değiştirme (sübstitüsyon)** | Bir atom/grup başka biriyle değişir | $CH_4 + Cl_2 \\xrightarrow{\\text{ışık}} CH_3Cl + HCl$ |\n| **Ayrılma (eliminasyon)** | Küçük molekül ayrılır, çift bağ oluşur | $CH_3CH_2OH \\xrightarrow{H_2SO_4,\\ 170\\,^\\circ C} CH_2{=}CH_2 + H_2O$ |\n| **Yükseltgenme** | Alkol → aldehit/keton → asit | $CH_3CH_2OH \\to CH_3CHO \\to CH_3COOH$ |\n| **Kondenzasyon (esterleşme)** | Asit + alkol → ester + su | $CH_3COOH + C_2H_5OH \\rightleftharpoons CH_3COOC_2H_5 + H_2O$ |\n| **Polimerleşme** | Monomerlerden polimer | n $CH_2{=}CH_2 \\to (-CH_2CH_2-)_n$ |\n\n# Alkollerin Yükseltgenmesi\n\n- **Primer** alkol → aldehit → karboksilik asit\n- **Sekonder** alkol → **keton**\n- **Tersiyer** alkol → **yükseltgenmez**\n\n# Markovnikov Kuralı\n\nSimetrik olmayan alkene $HX$ katılırken **H**, zaten **daha çok H taşıyan** karbona bağlanır: $CH_3CH{=}CH_2 + HBr \\to CH_3CHBrCH_3$ (2-bromopropan).",
     "ornekler": [
      {
       "soru": "2-propanol yükseltgenince hangi bileşik oluşur?",
       "cozum": "2-propanol **sekonder** alkoldür → **propanon (aseton)**, $CH_3COCH_3$ (keton)."
      },
      {
       "soru": "Propene ($CH_3CH{=}CH_2$) $HCl$ katılmasının ana ürünü nedir?",
       "cozum": "Markovnikov kuralı: H uçtaki $CH_2$'ye, Cl ortadaki karbona → **2-kloropropan**."
      }
     ],
     "ozet": [
      "Doymamış bileşikler katılma, doymuşlar yer değiştirme verir.",
      "Primer alkol → aldehit → asit; sekonder → keton; tersiyer yükseltgenmez.",
      "Markovnikov: H, H'si çok olan karbona."
     ]
    }
   },
   {
    "id": "k5",
    "code": "3.5",
    "title": {
     "tr": "Polimerler ve hayatımızdaki organik maddeler",
     "en": "Polymers and organic substances in daily life"
    },
    "content": {
     "anlatim": "# Polimer Türleri\n\n| Tür | Oluşum | Örnekler |\n|---|---|---|\n| **Katılma polimerleri** | Çift bağlı monomerler art arda bağlanır; yan ürün yok | **Polietilen (PE)** — poşet, **PVC** — boru, **polistiren (PS)** — köpük, **teflon (PTFE)** — tava kaplaması, **polipropilen (PP)** |\n| **Kondenzasyon polimerleri** | İki fonksiyonel gruplu monomerler; **su gibi küçük molekül ayrılır** | **Naylon** (poliamit), **PET** (polyester — pet şişe), **bakalit**, proteinler, nişasta |\n\n# Doğal Polimerler\n\n- **Nişasta, selüloz, glikojen:** glikoz monomeri (karbonhidrat)\n- **Proteinler:** aminoasitler arasında **peptit bağı** (kondenzasyon)\n- **DNA/RNA:** nükleotitler\n- **Doğal kauçuk:** izopren monomeri\n\n# Plastiklerin Geri Dönüşümü\n\nGeri dönüşüm kodları: **1 PET, 2 HDPE, 3 PVC, 4 LDPE, 5 PP, 6 PS, 7 diğer**.\n- **Termoplastik:** Isıtılınca yumuşar, yeniden şekillenir (PE, PET) → geri dönüştürülebilir.\n- **Termoset:** Bir kez sertleşir, ısıyla şekil almaz (bakalit).\n\n# Sabun ve Deterjan\n\n**Sabun:** Yağ asidi + NaOH/KOH (**sabunlaşma**). Molekülün **hidrofobik** uzun karbon zinciri yağı, **hidrofilik** $-COO^-Na^+$ ucu suyu tutar → **misel** oluşur. Sert suda $Ca^{2+}/Mg^{2+}$ ile çökelek yapar; deterjanlar bu sorunu azaltır.",
     "ornekler": [
      {
       "soru": "PET şişeler ve naylon hangi polimerleşme türüyle elde edilir? Neden?",
       "cozum": "**Kondenzasyon** — monomerlerin fonksiyonel grupları (asit–alkol, asit–amin) birleşirken **su** açığa çıkar."
      },
      {
       "soru": "Sabun molekülünün yağı temizleyebilmesini yapısıyla açıklayınız.",
       "cozum": "Uzun **apolar (hidrofobik)** kuyruk yağa, **iyonik (hidrofilik)** baş suya yönelir; yağ damlacığı misel içine hapsedilip suyla uzaklaştırılır."
      }
     ],
     "ozet": [
      "Katılma polimeri: PE, PVC, PS, teflon; yan ürün yok.",
      "Kondenzasyon polimeri: naylon, PET, proteinler; su ayrılır.",
      "Sabun: hidrofobik kuyruk + hidrofilik baş → misel."
     ]
    }
   }
  ]
 },
 {
  "id": "u4",
  "name": {
   "tr": "4. Ünite: Enerji Kaynakları ve Bilimsel Gelişmeler",
   "en": "Unit 4: Energy Sources and Scientific Developments"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "4.1",
    "title": {
     "tr": "Fosil yakıtlar, alternatif enerji kaynakları ve sürdürülebilirlik",
     "en": "Fossil fuels, alternative energy and sustainability"
    },
    "content": {
     "anlatim": "# Fosil Yakıtlar\n\n| Yakıt | Bileşim | Not |\n|---|---|---|\n| **Kömür** | Karbonca zengin (turba → linyit → taş kömürü → antrasit) | En çok CO₂ ve SO₂ salan yakıt |\n| **Petrol** | Hidrokarbon karışımı; **ayrımsal damıtma** ile benzin, motorin, gazyağı, asfalt | Kraking ile büyük moleküller küçültülür |\n| **Doğal gaz** | Büyük ölçüde **metan** | En az kirleten fosil yakıt |\n\n**Sorunlar:** **Sınırlı** ve yenilenemez; yanınca **CO₂** (küresel ısınma), **SO₂ ve NOₓ** (asit yağmuru), partikül madde, CO salımı. Dışa bağımlılık.\n\n# Alternatif ve Yenilenebilir Kaynaklar\n\n| Kaynak | Avantaj | Dezavantaj |\n|---|---|---|\n| **Güneş** | Tükenmez, temiz | Geceleri ve bulutlu havada yok, depolama gerekir |\n| **Rüzgâr** | Temiz, ucuzlayan | Değişken, gürültü, kuşlar |\n| **Hidroelektrik** | Ucuz, depolanabilir | Ekosistem ve yerleşimlere etki |\n| **Jeotermal** | Sürekli | Bölgesel, bazı gaz salımları |\n| **Biyokütle / biyoyakıt** | Atıklardan enerji, karbon nötre yakın | Tarım alanı rekabeti |\n| **Hidrojen** | Yanma ürünü su | Üretim (yeşil H₂), depolama ve taşıma zorluğu |\n| **Nükleer** | Çok yüksek enerji, CO₂ salımı yok | Radyoaktif atık, kaza riski, maliyet |\n\n# Sürdürülebilirlik ve Yeşil Kimya\n\n- **Sürdürülebilir kalkınma:** Gelecek kuşakların ihtiyaçlarını tehlikeye atmadan kalkınma.\n- **Yeşil kimya ilkeleri:** Atık oluşturmamak, zararsız çözücüler, enerji verimliliği, **yenilenebilir ham maddeler**, katalizör kullanımı, biyobozunur ürünler.\n- **Karbon ayak izi**ni azaltma, enerji verimliliği, geri dönüşüm.",
     "ornekler": [
      {
       "soru": "Doğal gazın kömüre göre daha 'temiz' bir yakıt sayılmasının kimyasal nedeni nedir?",
       "cozum": "Doğal gaz büyük ölçüde **metandır** ($CH_4$); karbon başına daha fazla hidrojen içerdiğinden aynı enerji için **daha az CO₂** üretir ve kükürt içermediği için **SO₂** salımı yok denecek kadar azdır."
      }
     ],
     "ozet": [
      "Fosil yakıtlar sınırlı; CO₂, SO₂, NOₓ salar.",
      "Yenilenebilir: güneş, rüzgâr, HES, jeotermal, biyokütle, H₂.",
      "Yeşil kimya: atık önleme, yenilenebilir ham madde."
     ]
    }
   },
   {
    "id": "k2",
    "code": "4.2",
    "title": {
     "tr": "Nanoteknoloji ve bilimsel gelişmeler",
     "en": "Nanotechnology and scientific developments"
    },
    "content": {
     "anlatim": "# Nanoteknoloji\n\n**1–100 nanometre** ölçeğinde maddenin kontrol edilmesi ve yeni özelliklerin kullanılması. Nano ölçekte **yüzey alanı/hacim oranı** çok büyür; renk, iletkenlik, dayanıklılık, tepkime yeteneği değişir (ör. altın nanoparçacıklar kırmızı-mor görünür).\n\n**Önemli nanomalzemeler:**\n- **Grafen:** Tek atom kalınlığında karbon tabakası; çok güçlü, iletken, esnek.\n- **Karbon nanotüpler**, **fullerenler** (C₆₀).\n- Gümüş nanoparçacıklar (antibakteriyel), titanyum dioksit (fotokatalitik, güneş kremi).\n\n| Alan | Uygulama |\n|---|---|\n| **Tıp** | Hedefe yönelik **ilaç taşıma**, kanser tedavisi, tanı kitleri |\n| **Enerji** | Daha verimli **güneş pilleri**, bataryalar, yakıt pilleri |\n| **Malzeme** | Hafif ve dayanıklı kompozitler, çizilmeye dayanıklı yüzeyler, **kendini temizleyen** camlar (lotus etkisi) |\n| **Çevre** | **Su arıtma** filtreleri, kirlilik sensörleri |\n| **Elektronik** | Daha küçük ve hızlı çipler |\n| **Tekstil** | Leke tutmayan, antibakteriyel kumaşlar |\n\n**Riskler:** Nanoparçacıkların solunum yoluyla vücuda girmesi, hücrelere etkisi ve çevrede birikmesi henüz tam bilinmemektedir → **ihtiyatlılık** ve düzenleme gerekir.\n\n# Kimyadaki Diğer Bilimsel Gelişmeler\n\n- **Polimer kimyası:** Biyobozunur plastikler (PLA), akıllı malzemeler.\n- **Katalizör ve enzim teknolojileri:** Daha düşük enerjiyle üretim.\n- **Karbon yakalama ve depolama.**\n- Yapay zekâ destekli **ilaç ve malzeme keşfi**.",
     "ornekler": [
      {
       "soru": "Nano boyuttaki bir katalizörün aynı kütledeki iri taneli katalizörden daha etkili olmasının nedeni nedir?",
       "cozum": "Nano boyutta **yüzey alanı/hacim oranı** çok büyüktür; tepkimeye girecek moleküllerle temas eden **yüzey atomu sayısı** artar, bu da tepkime hızını yükseltir."
      }
     ],
     "ozet": [
      "Nano: 1–100 nm, büyük yüzey/hacim oranı.",
      "Grafen, nanotüp, fulleren; tıp, enerji, çevre uygulamaları.",
      "Sağlık ve çevre riskleri araştırılmalı."
     ]
    }
   }
  ]
 }
];

/* KAMPUSAI ENRICHMENT 1.64 — generated by tools/apply-enrichment.mjs */
(function(){ const additions=[
  {
    "key": "12/kimya",
    "unit": "u1",
    "unitName": "10. Tema: Manners",
    "lesson": {
      "id": "ek164-026",
      "code": "EK.12.026",
      "title": {
        "tr": "Pil tepkimesinde elektron ve potansiyel",
        "en": "Electron balance and cell potential"
      },
      "provenance": {
        "authorship": "original-kampusai-supplement",
        "officialOutcome": false,
        "programmeReference": "https://mufredat.meb.gov.tr/ProgramDetay.aspx?PID=350",
        "programmeEdition": "legacy-reference",
        "review": "editorial-schema-math-checked-not-independent-teacher-validation"
      },
      "content": {
        "anlatim": "## Pil tepkimesinde elektron ve potansiyel\n\nAnotta yükseltgenme, katotta indirgenme olur; adlar galvanik pil ve elektrolizde değişmez. Yarı tepkimeleri elektron sayıları eşit olacak şekilde çarp, atom ve yük korunmasını denetle. Standart potansiyel şiddet özelliğidir; tepkime katsayısıyla çarpılmaz. Tuz köprüsünde iyonlar, dış devrede elektronlar hareket eder. Hücre potansiyelinde iki indirgenme potansiyelini doğru sırayla çıkar.\n\n### Dikkat noktaları\n\n- Anot yükseltgenme.\n- Potansiyel katsayıyla çarpılmaz.\n- Tuz köprüsünde iyon hareketi.\n\n> Bu, resmî yeni kazanım kodu değil, KampüsAI tarafından yazılmış ek öğrenme hedefidir.\n\n[Konu kapsamı için MEB programı](https://mufredat.meb.gov.tr/ProgramDetay.aspx?PID=350)",
        "ornekler": [
          {
            "soru": "İndirgenme potansiyelleri +0,34 V ve −0,76 V ise standart pil?",
            "cozum": "E°=0,34−(−0,76)=1,10 V."
          }
        ],
        "ozet": [
          "Anot yükseltgenme.",
          "Potansiyel katsayıyla çarpılmaz.",
          "Tuz köprüsünde iyon hareketi."
        ]
      }
    }
  },
  {
    "key": "12/kimya",
    "unit": "u1",
    "unitName": "10. Tema: Manners",
    "lesson": {
      "id": "ek164-027",
      "code": "EK.12.027",
      "title": {
        "tr": "Elektrolizde seri hücre ve elektron molü",
        "en": "Electron moles in series cells"
      },
      "provenance": {
        "authorship": "original-kampusai-supplement",
        "officialOutcome": false,
        "programmeReference": "https://mufredat.meb.gov.tr/ProgramDetay.aspx?PID=350",
        "programmeEdition": "legacy-reference",
        "review": "editorial-schema-math-checked-not-independent-teacher-validation"
      },
      "content": {
        "anlatim": "## Elektrolizde seri hücre ve elektron molü\n\nSeri devreden aynı sürede aynı yük geçer. Farklı iyonlardan biriken kütleler eşit olmayabilir; molar kütle ve elektron sayısı önemlidir. Önce Q=It, sonra elektron molü Q/F hesaplanır. Ürün molü elektron katsayısına bölünür. Sulu çözeltide ürün seçimi elektrot, derişim ve potansiyele bağlıdır; her metal iyonunun doğrudan birikeceğini varsayma.\n\n### Dikkat noktaları\n\n- Seride yük aynı.\n- Kütle M/n ile orantılı.\n- Önce elektrot ürününü belirle.\n\n> Bu, resmî yeni kazanım kodu değil, KampüsAI tarafından yazılmış ek öğrenme hedefidir.\n\n[Konu kapsamı için MEB programı](https://mufredat.meb.gov.tr/ProgramDetay.aspx?PID=350)",
        "ornekler": [
          {
            "soru": "1 mol elektron Ag⁺ ve Cu²⁺ hücrelerinde kaç mol metal ayırır?",
            "cozum": "Ag için 1 mol, Cu için 0,5 mol."
          }
        ],
        "ozet": [
          "Seride yük aynı.",
          "Kütle M/n ile orantılı.",
          "Önce elektrot ürününü belirle."
        ]
      }
    }
  },
  {
    "key": "12/kimya",
    "unit": "u2",
    "unitName": "10. Tema: Manners",
    "lesson": {
      "id": "ek164-028",
      "code": "EK.12.028",
      "title": {
        "tr": "Yapı izomeri ve geometrik izomer",
        "en": "Structural versus geometric isomers"
      },
      "provenance": {
        "authorship": "original-kampusai-supplement",
        "officialOutcome": false,
        "programmeReference": "https://mufredat.meb.gov.tr/ProgramDetay.aspx?PID=350",
        "programmeEdition": "legacy-reference",
        "review": "editorial-schema-math-checked-not-independent-teacher-validation"
      },
      "content": {
        "anlatim": "## Yapı izomeri ve geometrik izomer\n\nAynı molekül formülü farklı bağlantılarla yapı izomerleri verebilir. Geometrik izomerlikte bağlantı aynı, kısıtlı dönme çevresindeki yerleşim farklıdır. Alkenin her çift bağlı karbonunda iki farklı grup bulunmasını kontrol et. Karbon sayısının artması izomerlik değildir; aynı formül gerekir. Çizimi döndürmek her zaman yeni bileşik oluşturmaz. Ana zinciri ve fonksiyonel grubu belirle.\n\n### Dikkat noktaları\n\n- Önce formülleri karşılaştır.\n- Bağlantı farklıysa yapı izomeri.\n- Her çift bağ geometrik izomer vermez.\n\n> Bu, resmî yeni kazanım kodu değil, KampüsAI tarafından yazılmış ek öğrenme hedefidir.\n\n[Konu kapsamı için MEB programı](https://mufredat.meb.gov.tr/ProgramDetay.aspx?PID=350)",
        "ornekler": [
          {
            "soru": "2-büten neden geometrik izomer gösterebilirken 1-büten göstermez?",
            "cozum": "2-bütende her çift bağlı C iki farklı grup taşır; 1-bütenin uç C’sinde iki H aynıdır."
          }
        ],
        "ozet": [
          "Önce formülleri karşılaştır.",
          "Bağlantı farklıysa yapı izomeri.",
          "Her çift bağ geometrik izomer vermez."
        ]
      }
    }
  },
  {
    "key": "12/kimya",
    "unit": "u3",
    "unitName": "10. Tema: Manners",
    "lesson": {
      "id": "ek164-029",
      "code": "EK.12.029",
      "title": {
        "tr": "Fonksiyonel gruptan tepkimeye",
        "en": "From functional group to reaction"
      },
      "provenance": {
        "authorship": "original-kampusai-supplement",
        "officialOutcome": false,
        "programmeReference": "https://mufredat.meb.gov.tr/ProgramDetay.aspx?PID=350",
        "programmeEdition": "legacy-reference",
        "review": "editorial-schema-math-checked-not-independent-teacher-validation"
      },
      "content": {
        "anlatim": "## Fonksiyonel gruptan tepkimeye\n\nDavranışı toplam atom sayısı kadar fonksiyonel grup belirler. Aldehitte karbonil karbonuna H, ketonda iki karbon grubu bağlıdır. Karboksilik asitte karbonil ve hidroksil aynı karbondadır. Esterleşme uygun koşullarda denge tepkimesidir; suyu uzaklaştırmak ürün yönünü destekleyebilir. Benzer isim benzer güvenlik demek değildir; eğitim sorusu evde kimyasal karıştırma yönergesi değildir.\n\n### Dikkat noktaları\n\n- Karbonilin çevresine bak.\n- Esterleşme dengeye bağlı.\n- İsim benzerliği güvenlik kanıtı değil.\n\n> Bu, resmî yeni kazanım kodu değil, KampüsAI tarafından yazılmış ek öğrenme hedefidir.\n\n[Konu kapsamı için MEB programı](https://mufredat.meb.gov.tr/ProgramDetay.aspx?PID=350)",
        "ornekler": [
          {
            "soru": "Etanoik asit ile etanol esterleşmesinin organik ürünü?",
            "cozum": "Etil etanoat; diğer ürün su."
          }
        ],
        "ozet": [
          "Karbonilin çevresine bak.",
          "Esterleşme dengeye bağlı.",
          "İsim benzerliği güvenlik kanıtı değil."
        ]
      }
    }
  },
  {
    "key": "12/kimya",
    "unit": "u4",
    "unitName": "10. Tema: Manners",
    "lesson": {
      "id": "ek164-030",
      "code": "EK.12.030",
      "title": {
        "tr": "Yakıtları yaşam döngüsüyle karşılaştırma",
        "en": "Fuel life-cycle comparison"
      },
      "provenance": {
        "authorship": "original-kampusai-supplement",
        "officialOutcome": false,
        "programmeReference": "https://mufredat.meb.gov.tr/ProgramDetay.aspx?PID=350",
        "programmeEdition": "legacy-reference",
        "review": "editorial-schema-math-checked-not-independent-teacher-validation"
      },
      "content": {
        "anlatim": "## Yakıtları yaşam döngüsüyle karşılaştırma\n\nYakıtı yalnız kullanım anındaki gazla değerlendirmek yetersizdir. Üretim, taşıma, depolama, verim ve atık için sistem sınırı seç. Hidrojen kullanımda su oluştursa da üretim yolu toplam salımı değiştirir. Yenilenebilir ile sıfır çevresel etki aynı şey değildir. Eşit kütle yerine eşit yararlı enerji başına karşılaştır. Verinin yılı, birimi ve kapsadığı süreçleri belirt.\n\n### Dikkat noktaları\n\n- Üretimi dışlama.\n- Ortak hizmet/enerji birimi seç.\n- Yenilenebilir, etkisiz demek değil.\n\n> Bu, resmî yeni kazanım kodu değil, KampüsAI tarafından yazılmış ek öğrenme hedefidir.\n\n[Konu kapsamı için MEB programı](https://mufredat.meb.gov.tr/ProgramDetay.aspx?PID=350)",
        "ornekler": [
          {
            "soru": "Yakıtları eşit kg yerine hangi ortak büyüklükle karşılaştırabilirsin?",
            "cozum": "Aynı yaşam döngüsü sınırlarında g CO₂-eşdeğeri/kWh yararlı enerji."
          }
        ],
        "ozet": [
          "Üretimi dışlama.",
          "Ortak hizmet/enerji birimi seç.",
          "Yenilenebilir, etkisiz demek değil."
        ]
      }
    }
  }
]; additions.forEach(({key,unit,unitName,lesson})=>{const units=App.data.content[key];let u=units.find(x=>x.id===unit);if(!u){u={id:unit,name:{tr:unitName,en:unitName},outcomes:[]};const at=units.findIndex(x=>/^u/.test(x.id)||(/^t/.test(x.id)&&Number(x.id.slice(1))>Number(unit.slice(1))));if(at<0)units.push(u);else units.splice(at,0,u);}u.outcomes.push(lesson);}); })();

/* KAMPUSAI TEXTBOOK ADDITIONS — tools/apply-textbooks.mjs */
(function () {
  const additions = [
  {
    "key": "12/kimya",
    "unit": "u2",
    "unitName": {
      "tr": "2. Ünite: Karbon Kimyasına Giriş",
      "en": "Unit 2: Introduction to Carbon Chemistry"
    },
    "lesson": {
      "id": "meb-formul",
      "code": "",
      "title": {
        "tr": "Basit formül ve molekül formülü",
        "en": "Empirical and molecular formulas"
      },
      "provenance": {
        "authorship": "original-summary-user-supplied-textbook",
        "officialOutcome": false,
        "textbookId": "12-08",
        "pages": "93–100"
      },
      "content": {
        "anlatim": "# Basit formül ve molekül formülü\n\nBasit formül atomların en küçük tam sayı oranını verir. Molekül formülü gerçek atom sayısını gösterir ve mol kütlesiyle birlikte belirlenebilir.\n\n## Üzerinde düşün\n\nİki bileşiğin aynı basit formüle sahip olmasının aynı molekül olduğu sonucunu vermediğini açıkla.\n\n## Kaynaktan çalış\n\nKitabındaki şekil, grafik veya örneği bu anlatımla birlikte incele. Gözlenen bilgiyle kendi çıkarımını ayır ve gerekçeni metindeki bilgilerle destekle.\n\n> MEB · Kimya 12. Sınıf Ders Kitabı (Fen Lisesi) · PDF sayfaları 93–100.",
        "ornekler": [
          {
            "soru": "Bu bölümdeki kavramlar birbiriyle nasıl ilişkilidir?",
            "cozum": "Basit formül atomların en küçük tam sayı oranını verir. Molekül formülü gerçek atom sayısını gösterir ve mol kütlesiyle birlikte belirlenebilir."
          }
        ],
        "ozet": [
          "Basit formül atomların en küçük tam sayı oranını verir.",
          "İki bileşiğin aynı basit formüle sahip olmasının aynı molekül olduğu sonucunu vermediğini açıkla."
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
(function(){var A=[{"c":"12/kimya","u":"u1","o":"k1","m":"## Yarı Tepkimeyi Adım Adım Kur\nÖrnek: $MnO_4^-+8H^++5e^-\\rightarrow Mn^{2+}+4H_2O$. Mn +7'den +2'ye iner: 5 elektron alır. Bazik ortamda sonunda her H⁺ için iki tarafa OH⁻ eklenir.","q":[{"soru":"$Cr_2O_7^{2-}$ iyonunda Cr'nin yükseltgenme basamağı kaçtır?","cozum":"$2x+7(-2)=-2\\Rightarrow x=+6$."}],"s":["Alınan ve verilen elektron sayısı eşit olmalıdır."],"g":[{"h":"Yarı Tepkimeyi Adım Adım Kur","s":"akis | Asidik ortamda denkleştirme | Yarı tepkimeleri ayır > O için H₂O ekle > H için H⁺ ekle > Yük için e⁻ ekle > e⁻ sayılarını eşitle > Topla"},{"h":"Yarı Tepkimeyi Adım Adım Kur","s":"karsi | Yükseltgenme basamağı | Kural / Örnek ; Element: 0 / O₂, Fe ; Oksijen: genellikle −2 / H₂O₂'de −1 ; Hidrojen: ametalle +1 / NaH'de −1 ; Toplam: bileşikte 0, iyonda yüke eşit / SO₄²⁻'de S = +6"}]},{"c":"12/kimya","u":"u1","o":"k2","m":"## Pilin Yönünü Tahmin Et\n**Tuz köprüsü** yük dengesini sağlar: anyonlar anoda, katyonlar katoda gider. Elektrot potansiyeli büyük olan indirgenir. Katsayılar 2 ile çarpılsa da $E^\\circ$ **çarpılmaz**.","q":[{"soru":"$E^\\circ(Zn^{2+}/Zn)=-0{,}76$ V, $E^\\circ(Cu^{2+}/Cu)=+0{,}34$ V. Pil gerilimi kaçtır ve hangi elektrot aşınır?","cozum":"$0{,}34-(-0{,}76)=1{,}10$ V. Zn yükseltgenir ve aşınır; Cu elektrodun kütlesi artar."}],"s":["$E^\\circ_{pil}=E^\\circ_{katot}-E^\\circ_{anot}$ (indirgenme potansiyelleriyle)."],"g":[{"h":"Pilin Yönünü Tahmin Et","s":"hazir | Galvanik hücre | Galvanik hücre"},{"h":"Pilin Yönünü Tahmin Et","s":"cubuk | Standart pil gerilimi (V) | Zn–Cu=1.10 ; Zn–Ag=1.56 ; Cu–Ag=0.46"},{"h":"Pilin Yönünü Tahmin Et","s":"karsi | İki hücre | Galvanik / Elektrolitik ; Enerji: kimyasal → elektrik / elektrik → kimyasal ; İstemlilik: istemli / istemsiz ; Anot: (−), yükseltgenme / (+), yükseltgenme ; Katot: (+), indirgenme / (−), indirgenme"}]},{"c":"12/kimya","u":"u1","o":"k3","m":"## Faraday Hesabının Yolu","q":[{"soru":"9,65 A akım 1000 s geçirilirse CuSO₄ çözeltisinden kaç g Cu (64) toplanır?","cozum":"$Q=9650$ C → 0,1 mol e⁻ → 0,05 mol Cu → **3,2 g**."}],"s":["1 mol elektronun yükü yaklaşık 96 500 C'tur (1 Faraday)."],"g":[{"h":"Faraday Hesabının Yolu","s":"akis | Akımdan kütleye | I · t = Q > Q ÷ 96 500 = mol e⁻ > ÷ alınan e⁻ sayısı = mol metal > × M = kütle"},{"h":"Faraday Hesabının Yolu","s":"karsi | Korozyondan korunma | Mantığı ; Boya, yağ: hava ve suyu kesme ; Galvanizleme: Zn hem örter hem önce yükseltgenir ; Kurban elektrot: Mg gemi gövdesi yerine aşınır ; Alaşım: paslanmaz çelik (Cr)"},{"h":"Faraday Hesabının Yolu","s":"karsi | Günlük piller | Şarj / Kullanım ; Alkali: edilmez / kumanda ; Kurşunlu akü: edilir / otomobil ; Lityum iyon: edilir / telefon ; Yakıt hücresi: yakıt verildikçe çalışır / uzay aracı"}]},{"c":"12/kimya","u":"u1","o":"k4","m":"## Derişim Gerilimi Nasıl Oynatır?\n**Derişim pilinde** iki elektrot aynıdır, $E^\\circ=0$; seyreltik taraf anottur ve sistem derişimleri eşitlemeye çalışır. Sinir hücresindeki zar potansiyeli de derişim farkına dayanır.","s":["Derişim pilinde anot, derişimi küçük olan bölmedir."],"g":[{"h":"Derişim Gerilimi Nasıl Oynatır?","s":"grafik | Zn–Cu pilinde gerilim (V), logQ arttıkça düşer | y=1.10-0.0296x ; x: -4..4 ; y: 0.95..1.25 ; nokta (0,1.1) standart ; eksen log Q , E (V) ; gizle"},{"h":"Derişim Gerilimi Nasıl Oynatır?","s":"karsi | Etki | Zn–Cu pilinde sonuç ; [Cu²⁺] artar: gerilim artar ; [Zn²⁺] artar: gerilim azalır ; Elektrot kütlesi artar: değişmez ; Pil çalıştıkça: gerilim düşer, dengede 0 olur"}]},{"c":"12/kimya","u":"u1","o":"ek164-026","m":"## Elektronu Say, Gerilimi Çarpma\nKatsayıyla çarpılan **elektron sayısıdır**, gerilim değil. İş: $W=nFE$.","q":[{"soru":"$E^\\circ(Al^{3+}/Al)=-1{,}66$ V ve $E^\\circ(Cu^{2+}/Cu)=+0{,}34$ V ise bu pilin standart gerilimi kaçtır?","cozum":"$0{,}34-(-1{,}66)=2{,}00$ V; 2 ya da 3 ile çarpılmaz."}],"s":["Potansiyel şiddet özelliğidir, madde miktarına bağlı değildir."],"g":[{"h":"Elektronu Say, Gerilimi Çarpma","s":"karsi | 2Al + 3Cu²⁺ → 2Al³⁺ + 3Cu | Yükseltgenme / İndirgenme ; Yarı tepkime: Al → Al³⁺ + 3e⁻ / Cu²⁺ + 2e⁻ → Cu ; Katsayı: × 2 / × 3 ; Aktarılan e⁻: 6 / 6"}]},{"c":"12/kimya","u":"u1","o":"ek164-027","m":"## Seri Hücrede Ortak Olan Elektron","q":[{"soru":"Seri bağlı kaplardan birinde 10,8 g Ag (108) toplanırken diğerinde kaç g Cu (64) toplanır?","cozum":"0,1 mol Ag → 0,1 mol e⁻ → 0,05 mol Cu → **3,2 g**."}],"s":["Seri bağlı hücrelerden geçen elektron molü eşittir."],"g":[{"h":"Seri Hücrede Ortak Olan Elektron","s":"akis | Seri bağlı iki kap | Aynı akım, aynı süre > Aynı mol e⁻ > Ag⁺: 1 e⁻ alır > Cu²⁺: 2 e⁻ alır > Mol oranı Ag : Cu = 2 : 1"},{"h":"Seri Hücrede Ortak Olan Elektron","s":"cubuk | 0,2 mol e⁻ geçince toplanan metal (g) | Ag=21.6 ; Cu=6.4 ; Al=1.8"}]},{"c":"12/kimya","u":"u2","o":"k1","m":"## Hibritleşmeyi Bağ Sayarak Bul\nBir karbona bağlı **atom sayısını** say: 4 → sp³, 3 → sp², 2 → sp. Karbonun dört bağ yapabilmesi ve kendisiyle zincir kurabilmesi, milyonlarca organik bileşiğin nedenidir.","q":[{"soru":"$CH_2=CH-C\\equiv N$ molekülündeki karbonların hibritleşmesini soldan sağa yaz.","cozum":"sp², sp², sp (üçlü bağlı karbon iki atoma bağlıdır)."}],"s":["Hibrit orbital sayısı, σ bağı ile ortaklanmamış çift toplamıdır."],"g":[{"h":"Hibritleşmeyi Bağ Sayarak Bul","s":"mol | Metan: sp³, düzgün dörtyüzlü, 109,5° | C ; -H ; -H ; -H ; -H"},{"h":"Hibritleşmeyi Bağ Sayarak Bul","s":"karsi | Karbonun hibritleşmesi | Bağ grubu / Geometri / Örnek ; sp³: 4 / düzgün dörtyüzlü, 109,5° / CH₄ ; sp²: 3 / üçgen düzlem, 120° / C₂H₄ ; sp: 2 / doğrusal, 180° / C₂H₂"},{"h":"Hibritleşmeyi Bağ Sayarak Bul","s":"karsi | σ ve π bağları | σ / π ; Tekli bağ: 1 / 0 ; İkili bağ: 1 / 1 ; Üçlü bağ: 1 / 2"}]},{"c":"12/kimya","u":"u2","o":"k2","m":"## İzomer Ağacı\nCis–trans için **her iki** çift bağlı karbonda da iki farklı grup bulunmalıdır. **Kiral** karbon dört farklı gruba bağlıdır; ayna görüntüsü kendisiyle çakışmaz (sağ el–sol el).","s":["İzomerlerin kapalı formülü aynı, açık formülü farklıdır."],"g":[{"h":"İzomer Ağacı","s":"agac | İzomerlik | İzomerlik ; Zincir: bütan – izobütan ; Konum: 1-propanol – 2-propanol ; Fonksiyonel grup: etanol – dimetil eter ; Stereo: cis–trans, enantiyomer"},{"h":"İzomer Ağacı","s":"cizim | cis ve trans 2-büten | cizgi 0,0 1.6,0 ; cizgi 0,0.18 1.6,0.18 ; cizgi 0,0.1 -0.8,1 ; cizgi 1.6,0.1 2.4,1 ; cizgi 0,0.1 -0.8,-0.8 ; cizgi 1.6,0.1 2.4,-0.8 ; yazi -1.2,1.3 CH₃ ; yazi 2.8,1.3 CH₃ ; yazi -1.1,-1 H ; yazi 2.7,-1 H ; yazi 0.8,-1.8 cis ; cizgi 6,0 7.6,0 ; cizgi 6,0.18 7.6,0.18 ; cizgi 6,0.1 5.2,1 ; cizgi 7.6,0.1 8.4,-0.8 ; cizgi 6,0.1 5.2,-0.8 ; cizgi 7.6,0.1 8.4,1 ; yazi 4.8,1.3 CH₃ ; yazi 8.8,-1.1 CH₃ ; yazi 4.9,-1 H ; yazi 8.7,1.2 H ; yazi 6.8,-1.8 trans"}]},{"c":"12/kimya","u":"u2","o":"ek164-028","m":"## Adım Adım Karar","q":[{"soru":"1-büten geometrik izomerlik gösterir mi?","cozum":"Göstermez: birinci karbonda **iki H** vardır, iki farklı grup koşulu sağlanmaz."}],"s":["Çift bağlı karbonlardan birinde iki aynı grup varsa cis–trans yoktur."],"g":[{"h":"Adım Adım Karar","s":"akis | Aynı mı, izomer mi? | Kapalı formül aynı mı? > Bağlanma sırası aynı mı? > Hayır: yapı izomeri > Evet: çift bağda grupların yeri farklı mı? > Evet: geometrik izomer"},{"h":"Adım Adım Karar","s":"karsi | C₄H₁₀O'dan örnekler | Türü ; 1-bütanol ve 2-bütanol: konum izomeri ; 1-bütanol ve dietil eter: fonksiyonel grup izomeri ; 1-bütanol ve 2-metil-1-propanol: zincir izomeri"}]},{"c":"12/kimya","u":"u2","o":"meb-formul","m":"## Kütle Yüzdesinden Formüle\nBasit formül yalnız **oranı**, molekül formülü gerçek sayıyı verir. Oranlar 1,5 çıkarsa yuvarlama; hepsini 2 ile çarp.","q":[{"soru":"0,05 molü yakıldığında 4,4 g CO₂ ve 2,7 g H₂O veren hidrokarbonun molekül formülü nedir?","cozum":"0,1 mol CO₂ → 0,1 mol C; 0,15 mol H₂O → 0,3 mol H. 1 molde 2 mol C ve 6 mol H vardır: **C₂H₆** (basit formülü CH₃)."}],"s":["Molekül formülü = (basit formül) × n."],"g":[{"h":"Kütle Yüzdesinden Formüle","s":"akis | %40 C, %6,7 H, %53,3 O; M = 180 | 100 g al: 40 / 6,7 / 53,3 g > Mole çevir: 3,33 / 6,7 / 3,33 > En küçüğe böl: 1 : 2 : 1 > Basit formül CH₂O (30) > 180 / 30 = 6 > C₆H₁₂O₆"},{"h":"Kütle Yüzdesinden Formüle","s":"karsi | Aynı basit formül, farklı madde (CH₂O) | Molekül formülü ; Formaldehit: CH₂O ; Asetik asit: C₂H₄O₂ ; Glikoz: C₆H₁₂O₆"}]},{"c":"12/kimya","u":"u3","o":"k1","m":"## Adlandırmada Beş Adım","q":[{"soru":"$CH_3-CH(CH_3)-CH_2-CH=CH_2$ bileşiğini adlandır.","cozum":"Çift bağa yakın uç sağdır: zincir 5 karbon, çift bağ 1'de, metil 4'te → **4-metil-1-penten**."}],"s":["Numaralandırmada çoklu bağ, dallanmadan önceliklidir."],"g":[{"h":"Adlandırmada Beş Adım","s":"akis | IUPAC | En uzun zinciri bul (çoklu bağı içersin) > Dallanmaya/çoklu bağa yakın uçtan numarala > Dalları alfabetik yaz > Konum numarası ekle > -an, -en, -in"},{"h":"Adlandırmada Beş Adım","s":"cizim | 2-metilbütan (iskelet) | cizgi 0,0 1.4,0.8 2.8,0 4.2,0.8 ; cizgi 1.4,0.8 1.4,2.2 ; yazi 0,-0.5 1 ; yazi 1.4,0.2 2 ; yazi 2.8,-0.5 3 ; yazi 4.2,1.3 4 ; yazi 1.4,2.6 CH₃"},{"h":"Adlandırmada Beş Adım","s":"karsi | Hidrokarbonlar | Genel formül / Ayırt edici ; Alkan: CₙH₂ₙ₊₂ / yer değiştirme verir ; Alken: CₙH₂ₙ / bromlu suyun rengini giderir ; Alkin (uç): CₙH₂ₙ₋₂ / amonyaklı AgNO₃ ile çökelek ; Sikloalkan: CₙH₂ₙ / alkenle izomer"}]},{"c":"12/kimya","u":"u3","o":"k2","m":"## Grubu Tanı, Kokuyu ve Kaynamayı Tahmin Et\nAlkol ve asitler kendi aralarında **hidrojen bağı** yaptığından yüksek sıcaklıkta kaynar; eter ve ketonlar yapamaz. Esterler meyve kokuludur. Metanol zehirlidir, körlüğe yol açabilir.","q":[{"soru":"Aynı kapalı formüle ($C_3H_6O$) sahip propanal ile propanon Tollens ayıracıyla nasıl ayrılır?","cozum":"Propanal (aldehit) yükseltgenir ve **gümüş aynası** oluşturur; propanon (keton) tepkime vermez."}],"s":["Aldehit uçta, keton zincir içinde karbonil taşır."],"g":[{"h":"Grubu Tanı, Kokuyu ve Kaynamayı Tahmin Et","s":"cubuk | Benzer kütlelerde kaynama noktası (K) | propan=231 ; dimetil eter=249 ; etanal=293 ; etanol=351 ; metanoik asit=374"},{"h":"Grubu Tanı, Kokuyu ve Kaynamayı Tahmin Et","s":"karsi | Fonksiyonel gruplar | Grup / Ad eki ; Alkol: –OH / -ol ; Eter: –O– / eter ; Aldehit: –CHO / -al ; Keton: –CO– / -on ; Karboksilik asit: –COOH / -oik asit ; Ester: –COO– / -oat"}]},{"c":"12/kimya","u":"u3","o":"k3","m":"## Benzende Bağlar Eşittir\nBağ uzunluğunun tekli ile ikili arasında ve hepsinin eşit olması **rezonansın** kanıtıdır. Kararlılığı nedeniyle benzen katılma değil **yer değiştirme** tepkimesi verir. Benzen kanserojendir; toluen birçok yerde onun yerine kullanılır.","s":["Aromatik halkada π elektronları altı karbona dağılmıştır."],"g":[{"h":"Benzende Bağlar Eşittir","s":"cizim | Benzen: delokalize elektronlar çemberle gösterilir | cokgen 0,2 1.732,1 1.732,-1 0,-2 -1.732,-1 -1.732,1 ; cember 0,0 1.15"},{"h":"Benzende Bağlar Eşittir","s":"karsi | İki sübstitüentli halka | Konum / Örnek ; Orto (o-): 1,2 / o-ksilen ; Meta (m-): 1,3 / m-ksilen ; Para (p-): 1,4 / p-ksilen"},{"h":"Benzende Bağlar Eşittir","s":"cubuk | Karbon–karbon bağ uzunluğu (pm) | C–C=154 ; benzen=139 ; C=C=134"}]},{"c":"12/kimya","u":"u3","o":"k4","m":"## Oku Değil, Atomları İzle\n**Markovnikov:** HX katılırken H, hidrojeni **çok** olan karbona gider: propen + HBr → 2-bromopropan (ana ürün).","s":["İkincil alkol yükseltgenince keton oluşur."],"g":[{"h":"Oku Değil, Atomları İzle","s":"karsi | Tepkime türleri | Ne olur? / Örnek ; Katılma: π bağı açılır / C₂H₄ + H₂ → C₂H₆ ; Yer değiştirme: H yerine atom girer / CH₄ + Cl₂ → CH₃Cl + HCl ; Ayrılma: π bağı oluşur / C₂H₅OH → C₂H₄ + H₂O ; Kondenzasyon: küçük molekül ayrılır / asit + alkol → ester + su"},{"h":"Oku Değil, Atomları İzle","s":"akis | Alkolün yükseltgenmesi | Birincil: alkol → aldehit → asit > İkincil: alkol → keton > Üçüncül: kolay yükseltgenmez"}]},{"c":"12/kimya","u":"u3","o":"k5","m":"## Katılma mı, Kondenzasyon mu?\nSert suda sabun Ca²⁺ ve Mg²⁺ ile **çökelek** verir, köpürmez; deterjan bundan daha az etkilenir.","s":["Kondenzasyon polimerleşmesinde küçük molekül açığa çıkar."],"g":[{"h":"Katılma mı, Kondenzasyon mu?","s":"karsi | İki polimerleşme | Katılma / Kondenzasyon ; Monomer: çift bağ içerir / iki uçta fonksiyonel grup ; Yan ürün: yok / su gibi küçük molekül ; Örnek: PE, PVC, teflon / PET, naylon, protein"},{"h":"Katılma mı, Kondenzasyon mu?","s":"cizim | Sabun yağı misel içine alır (şematik) | disk 0,0 1 ; yazi 0,0 yağ ; cizgi 0.9,0.4 1.9,0.8 ; cizgi 0.4,0.9 0.8,1.9 ; cizgi -0.4,0.9 -0.8,1.9 ; cizgi -0.9,0.4 -1.9,0.8 ; cizgi -0.9,-0.4 -1.9,-0.8 ; cizgi -0.4,-0.9 -0.8,-1.9 ; cizgi 0.4,-0.9 0.8,-1.9 ; cizgi 0.9,-0.4 1.9,-0.8 ; disk 2,0.85 0.18 ; disk 0.85,2 0.18 ; disk -0.85,2 0.18 ; disk -2,0.85 0.18 ; disk -2,-0.85 0.18 ; disk -0.85,-2 0.18 ; disk 0.85,-2 0.18 ; disk 2,-0.85 0.18 ; yazi 3.4,1 polar uç ; yazi 3.3,-1 su"}]},{"c":"12/kimya","u":"u3","o":"ek164-029","m":"## Dönüşüm Haritası","q":[{"soru":"Na ile H₂ çıkaran ama NaHCO₃ ile gaz vermeyen, yükseltgendiğinde keton oluşturan $C_3H_8O$ hangisidir?","cozum":"–OH içerir, asit değildir ve ikincildir: **2-propanol**."}],"s":["NaHCO₃ ile CO₂ çıkışı karboksilik asidi gösterir."],"g":[{"h":"Dönüşüm Haritası","s":"akis | Etenden esansa | Eten + H₂O > Etanol > Yükseltgeme: etanal > Etanoik asit > + metanol: metil etanoat + su"},{"h":"Dönüşüm Haritası","s":"karsi | Ayıraç | Olumlu sonuç / Neyi gösterir? ; Bromlu su: renk kaybolur / C=C, C≡C ; Na metali: H₂ çıkar / –OH, –COOH ; NaHCO₃: CO₂ çıkar / –COOH ; Tollens: gümüş aynası / –CHO"}]},{"c":"12/kimya","u":"u4","o":"k1","m":"## Yakıtı Enerjisi ve Karbonuyla Oku\nHidrojen bir **enerji taşıyıcısıdır**, kaynak değil: önce başka bir enerjiyle üretilir. Kütlece enerjisi yüksek, ama hacimce düşüktür; depolamak zordur.","q":[{"soru":"Doğal gaz neden kömürden \"daha temiz\" ama \"temiz\" değil sayılır?","cozum":"Aynı enerji için daha az CO₂, SO₂ ve kül üretir; ancak yine CO₂ salar ve sızan metan güçlü bir sera gazıdır."}],"s":["Yakıt karşılaştırmasında aynı enerji miktarı temel alınır."],"g":[{"h":"Yakıtı Enerjisi ve Karbonuyla Oku","s":"cubuk | Kütle başına enerji (MJ/kg, yaklaşık) | odun=16 ; kömür=27 ; benzin=46 ; doğal gaz=50 ; hidrojen=120"},{"h":"Yakıtı Enerjisi ve Karbonuyla Oku","s":"cubuk | Birim enerji başına CO₂ (g/MJ, yaklaşık) | doğal gaz=56 ; benzin=69 ; kömür=95"},{"h":"Yakıtı Enerjisi ve Karbonuyla Oku","s":"karsi | Hidrojen \"rengi\" | Üretimi ; Gri: doğal gazdan, CO₂ salar ; Mavi: doğal gazdan, CO₂ tutulur ; Yeşil: yenilenebilir elektrikle suyun elektrolizi"}]},{"c":"12/kimya","u":"u4","o":"k2","m":"## Küçüldükçe Yüzey Büyür\n1 nm = $10^{-9}$ m; insan saçı yaklaşık 80 000 nm kalınlığındadır. Altın nanoparçacıkları boyuta göre **kırmızı** görünebilir: özellik yalnız maddeye değil boyuta da bağlıdır.","q":[{"soru":"Nanoparçacıklar neden iyi katalizördür?","cozum":"Toplam yüzey alanı/hacim oranı çok büyüktür; tepkimeye giren tanecikler için daha fazla etkin yüzey bulunur."}],"s":["Nano ölçekte yüzey/hacim oranı hızla büyür."],"g":[{"h":"Küçüldükçe Yüzey Büyür","s":"cubuk | 1 cm³'lük küp parçalanırsa toplam yüzey (cm²) | 1 cm=6 ; 0,5 cm=12 ; 0,1 cm=60 ; 0,01 cm=600"},{"h":"Küçüldükçe Yüzey Büyür","s":"karsi | Karbon nanoyapıları | Yapı / Kullanım ; Grafen: tek atom kalınlığında tabaka / esnek elektronik ; Nanotüp: kıvrılmış grafen / hafif, dayanıklı malzeme ; Fulleren (C₆₀): futbol topu biçimi / ilaç taşıma araştırmaları"},{"h":"Küçüldükçe Yüzey Büyür","s":"akis | Hedefli ilaç fikri | İlaç nanoparçacığa yüklenir > Hastalıklı hücreyi tanır > Orada bırakılır > Yan etki azalır"}]},{"c":"12/kimya","u":"u4","o":"ek164-030","m":"## Beşikten Mezara","q":[{"soru":"Üretiminde 4 t fazla CO₂ salan elektrikli araç, km başına 100 g daha az salıyorsa kaç km sonra başabaş olur?","cozum":"$\\frac{4\\,000\\,000}{100}=$ **40 000 km**."}],"s":["Karşılaştırma yalnız kullanım aşamasına bakılarak yapılmaz."],"g":[{"h":"Beşikten Mezara","s":"dongu | Yaşam döngüsü | Ham madde > Üretim > Taşıma > Kullanım > Atık ve geri kazanım"},{"h":"Beşikten Mezara","s":"karsi | Elektrikli ve benzinli otomobil | Elektrikli / Benzinli ; Üretim: batarya nedeniyle yüksek / daha düşük ; Kullanım: elektriğin kaynağına bağlı / egzozdan CO₂ ; Ömür sonu: batarya geri dönüşümü / metal geri dönüşümü"}]}],b=0;A.forEach(function(a){var units=App.data.content[a.c],u=units.find(function(x){return x.id===a.u;});if(!u){u={id:a.u,name:a.n,outcomes:[]};if(a.b)units.splice(b++,0,u);else units.push(u);}if(!a.o)return;var o=u.outcomes.find(function(x){return x.id===a.o;});if(!o){o={id:a.o,code:a.k,title:a.t,content:{anlatim:"",ornekler:[],ozet:[]}};if(!a.k)delete o.code;u.outcomes.push(o);}var c=o.content;if(a.m)c.anlatim=(c.anlatim?c.anlatim.replace(/\s+$/,"")+"\n\n":"")+a.m;c.ornekler=(c.ornekler||[]).concat(a.q||[]);c.ozet=(c.ozet||[]).concat(a.s||[]);if(a.g)c.gorseller=a.g;});})();
