/* =========================================================
   12. Sınıf Matematik — detaylı konu anlatım notları
   Kaynak: kullanıcının verdiği "Matematik 12 Detaylı Konu Anlatım Notları" (7 ünite).
   Kazanım kodları kaynaktaki bölüm numaralarıdır. Düzeltme: üstel fonksiyonun grafiği y eksenini (0,1)'de keser, x eksenini hiç kesmez. Her konuya çözümlü örnekler, işlem tabloları ve uygulamalar eklendi.
   Üretici: tools/gen9/ (bu dosyayı elle değil, üreticiden düzenleyin).

   Biçim (curriculum-data.js ile aynı):
     ünite   { id, name, outcomes: [...] }
     kazanım { id, code, title, content: { anlatim, ornekler, ozet } }
   ========================================================= */
App.data.content = App.data.content || {};
App.data.content["12/matematik"] = [
 {
  "id": "u1",
  "name": {
   "tr": "1. Ünite: Üstel ve Logaritmik Fonksiyonlar",
   "en": "Unit 1: Exponential and Logarithmic Functions"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "1.1",
    "title": {
     "tr": "Üstel fonksiyon",
     "en": "Exponential function"
    },
    "content": {
     "anlatim": "# Tanım\n\n$a > 0$, $a \\neq 1$ olmak üzere\n$$f: \\mathbb{R} \\to (0, \\infty), \\quad f(x) = a^x$$\nfonksiyonuna **üstel fonksiyon** denir ($a$: taban).\n\n# Özellikler\n\n- Tanım kümesi $\\mathbb{R}$, görüntü kümesi $(0, \\infty)$ → değerleri **her zaman pozitif**.\n- $f(0) = 1$ → grafik daima $(0, 1)$ noktasından geçer (**y eksenini kesen nokta**); **x eksenini hiç kesmez**.\n- $a > 1$ ise **artan**, $0 < a < 1$ ise **azalan**.\n- $x$ ekseni ($y = 0$) **yatay asimptottur**.\n- $a^{x_1 + x_2} = a^{x_1}\\cdot a^{x_2}$, $\\;a^{x_1 - x_2} = \\dfrac{a^{x_1}}{a^{x_2}}$, $\\;(a^x)^n = a^{nx}$.\n- **Bire bir ve örten** (görüntü kümesine) → tersi vardır: **logaritma**.\n- $y = a^x$ ile $y = \\left(\\frac1a\\right)^x$ grafikleri **y eksenine göre simetriktir**.\n\n# Doğal Üstel Fonksiyon\n\n$e \\approx 2{,}71828$ olmak üzere $f(x) = e^x$. $e = \\lim\\limits_{n\\to\\infty}\\left(1 + \\dfrac1n\\right)^n$.\n\n# Modelleme\n\n$$A(t) = A_0\\,a^t \\quad \\text{ya da} \\quad A(t) = A_0\\,e^{kt}$$\n- **Büyüme** ($a > 1$, $k > 0$): bakteri çoğalması, nüfus, **bileşik faiz** $A = P\\left(1 + \\dfrac{r}{n}\\right)^{nt}$.\n- **Azalma** ($0 < a < 1$, $k < 0$): radyoaktif bozunma, ilacın kandan atılması, Newton'un soğuma yasası.",
     "ornekler": [
      {
       "soru": "$f(x) = 2^x$ için $f(3)$, $f(-2)$ ve $f\\left(\\frac12\\right)$ değerlerini bulunuz.",
       "cozum": "$f(3) = 8$, $f(-2) = \\frac14$, $f\\left(\\frac12\\right) = \\sqrt2$."
      },
      {
       "soru": "Her saatte iki katına çıkan 500 bakterilik bir koloni 5 saat sonra kaç bakteri olur?",
       "cozum": "$A(t) = 500 \\cdot 2^t \\Rightarrow A(5) = 500 \\cdot 32 = 16\\,000$."
      }
     ],
     "ozet": [
      "$f(x)=a^x$: değerler pozitif, $(0,1)$'den geçer.",
      "$a>1$ artan, $0<a<1$ azalan; $y=0$ asimptot.",
      "Büyüme–azalma modelleri $A_0a^t$."
     ]
    }
   },
   {
    "id": "k2",
    "code": "1.2",
    "title": {
     "tr": "Logaritma fonksiyonu ve özellikleri",
     "en": "Logarithmic function and properties"
    },
    "content": {
     "anlatim": "# Tanım\n\n$a > 0$, $a \\neq 1$, $b > 0$ olmak üzere\n$$\\log_a b = c \\iff a^c = b$$\nLogaritma, üstel fonksiyonun **tersidir**: $f(x) = a^x \\Rightarrow f^{-1}(x) = \\log_a x$.\n\n- Tanım kümesi $(0, \\infty)$, görüntü kümesi $\\mathbb{R}$.\n- $\\log_a 1 = 0$, $\\log_a a = 1$, $\\log_a a^x = x$, $a^{\\log_a x} = x$.\n- **Adi logaritma:** $\\log x = \\log_{10} x$. **Doğal logaritma:** $\\ln x = \\log_e x$.\n\n# Kurallar\n\n$$\\log_a(xy) = \\log_a x + \\log_a y \\qquad \\log_a\\frac{x}{y} = \\log_a x - \\log_a y$$\n$$\\log_a x^n = n\\log_a x \\qquad \\log_{a^m} x^n = \\frac{n}{m}\\log_a x$$\n$$\\text{Taban değiştirme: } \\log_a b = \\frac{\\log_c b}{\\log_c a} = \\frac{\\ln b}{\\ln a} \\qquad \\log_a b \\cdot \\log_b a = 1$$\n\n# Grafik\n\n$y = \\log_a x$ ile $y = a^x$ grafikleri **$y = x$ doğrusuna göre simetriktir**.\n- $(1, 0)$ noktasından geçer; **$x = 0$ düşey asimptottur**.\n- $a > 1$ artan, $0 < a < 1$ azalan.\n\n**Uygulamalar:** Deprem büyüklüğü (Richter), ses şiddeti (desibel), **pH** $= -\\log[H^+]$.",
     "ornekler": [
      {
       "soru": "$\\log 2 = 0{,}301$ ise $\\log 40$ ve $\\log_2 5$ değerlerini bulunuz.",
       "cozum": "$\\log 40 = \\log 4 + \\log 10 = 2(0{,}301) + 1 = 1{,}602$. $\\log_2 5 = \\frac{\\log 5}{\\log 2} = \\frac{1 - 0{,}301}{0{,}301} \\approx 2{,}32$."
      },
      {
       "soru": "$\\log_3 81 + \\log_2 \\frac18 - \\ln e^5$ işleminin sonucu nedir?",
       "cozum": "$4 + (-3) - 5 = -4$."
      }
     ],
     "ozet": [
      "$\\log_ab=c \\iff a^c=b$; $\\log_a$ üstelin tersi.",
      "Çarpım → toplam, bölüm → fark, kuvvet → katsayı.",
      "Grafik $(1,0)$'dan geçer, $x=0$ asimptot."
     ]
    }
   },
   {
    "id": "k3",
    "code": "1.3",
    "title": {
     "tr": "Üstel ve logaritmik denklem ve eşitsizlikler",
     "en": "Exponential and logarithmic equations and inequalities"
    },
    "content": {
     "anlatim": "# Üstel Denklem Çözme Yolları\n\n1. **Tabanları eşitle:** $a^{f(x)} = a^{g(x)} \\Rightarrow f(x) = g(x)$.\n2. **İki tarafın logaritmasını al:** $3^x = 7 \\Rightarrow x = \\log_3 7$.\n3. **Değişken değiştir:** $4^x - 3\\cdot2^x + 2 = 0$ → $t = 2^x$ → $t^2 - 3t + 2 = 0$.\n\n# Logaritmik Denklemler\n\n$\\log_a f(x) = \\log_a g(x) \\Rightarrow f(x) = g(x)$. **Tanım kontrolü zorunludur:** logaritmanın içi **pozitif**, taban pozitif ve 1'den farklı olmalı; şartı sağlamayan kökler **elenir**.\n\n# Eşitsizlikler\n\n| Taban | Fonksiyon | Eşitsizlik yönü |\n|---|---|---|\n| $a > 1$ | Artan | **Korunur**: $a^{f} < a^{g} \\iff f < g$ |\n| $0 < a < 1$ | Azalan | **Değişir**: $a^{f} < a^{g} \\iff f > g$ |\n\nLogaritmik eşitsizlikte ayrıca **tanım aralığı** ile çözüm kümesinin **kesişimi** alınır.",
     "ornekler": [
      {
       "soru": "$2^{x+1} = 8^{x-2}$ denklemini çözünüz.",
       "cozum": "$2^{x+1} = 2^{3x-6} \\Rightarrow x + 1 = 3x - 6 \\Rightarrow x = \\frac72$."
      },
      {
       "soru": "$\\log_3(x-1) + \\log_3(x+1) = 1$ denklemini çözünüz.",
       "cozum": "$\\log_3(x^2-1) = 1 \\Rightarrow x^2 - 1 = 3 \\Rightarrow x = \\pm2$. Tanım: $x > 1$ → çözüm **$x = 2$** ($x = -2$ elenir)."
      },
      {
       "soru": "$\\left(\\frac12\\right)^{x-3} > 4$ eşitsizliğini çözünüz.",
       "cozum": "$\\left(\\frac12\\right)^{x-3} > \\left(\\frac12\\right)^{-2}$; taban $<1$ olduğundan yön değişir: $x - 3 < -2 \\Rightarrow x < 1$."
      }
     ],
     "ozet": [
      "Tabanları eşitle, logaritma al ya da değişken değiştir.",
      "Logaritmik denklemde tanım kontrolü şart.",
      "Taban 0 ile 1 arasında ise eşitsizlik yön değiştirir."
     ]
    }
   }
  ]
 },
 {
  "id": "u2",
  "name": {
   "tr": "2. Ünite: Diziler",
   "en": "Unit 2: Sequences"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "2.1",
    "title": {
     "tr": "Gerçek sayı dizileri: aritmetik ve geometrik diziler",
     "en": "Real sequences: arithmetic and geometric"
    },
    "content": {
     "anlatim": "# Dizi\n\nPozitif tam sayılar kümesinden gerçek sayılara tanımlı fonksiyon: $(a_n) = (a_1, a_2, a_3, \\ldots)$. $a_n$: **genel terim**.\n- **Sonlu / sonsuz** dizi; **sabit dizi** $(a_n) = (c)$.\n- **Artan:** $a_{n+1} > a_n$; **azalan:** $a_{n+1} < a_n$.\n- **İndirgemeli (rekürsif) tanım:** Fibonacci $a_{n+2} = a_{n+1} + a_n$.\n\n# Aritmetik Dizi (ortak fark $d$)\n\n$$a_{n+1} - a_n = d \\qquad a_n = a_1 + (n-1)d \\qquad a_n = a_m + (n-m)d$$\n$$S_n = \\frac{n}{2}(a_1 + a_n) = \\frac{n}{2}\\left[2a_1 + (n-1)d\\right]$$\n- Ardışık üç terimde ortadaki, diğer ikisinin **aritmetik ortalamasıdır**: $b = \\dfrac{a + c}{2}$.\n- Örnek: $1 + 2 + \\cdots + n = \\dfrac{n(n+1)}{2}$.\n\n# Geometrik Dizi (ortak oran $r$)\n\n$$\\frac{a_{n+1}}{a_n} = r \\qquad a_n = a_1\\,r^{n-1}$$\n$$S_n = a_1\\frac{r^n - 1}{r - 1}\\ (r \\neq 1) \\qquad r = 1 \\Rightarrow S_n = n\\,a_1$$\n- Ardışık üç terimde ortadakinin karesi diğer ikisinin çarpımıdır: $b^2 = ac$ (**geometrik ortalama**).\n- **Sonsuz geometrik seri** ($|r| < 1$): $$S = \\frac{a_1}{1 - r}$$\n\n# Dizi Limitine Giriş\n\n$n \\to \\infty$ iken $a_n$ bir $L$ sayısına yaklaşıyorsa dizi **yakınsaktır**: $\\lim a_n = L$. Aksi hâlde **ıraksaktır**.\n- $\\lim \\dfrac1n = 0$; $|r| < 1$ ise $\\lim r^n = 0$.\n- $0{,}\\overline{3} = \\dfrac{3}{10} + \\dfrac{3}{100} + \\cdots = \\dfrac{3/10}{1 - 1/10} = \\dfrac13$.\n\n**Gerçek hayat:** Kira ve maaş artışları (aritmetik), bileşik faiz ve nüfus (geometrik), zıplayan topun toplam yolu (sonsuz geometrik seri).",
     "ornekler": [
      {
       "soru": "Bir aritmetik dizide $a_3 = 11$, $a_8 = 26$ ise $a_1$, $d$ ve $S_{10}$ nedir?",
       "cozum": "$5d = 15 \\Rightarrow d = 3$, $a_1 = 11 - 6 = 5$. $a_{10} = 5 + 27 = 32$, $S_{10} = \\frac{10}{2}(5 + 32) = 185$."
      },
      {
       "soru": "$2 + 1 + \\frac12 + \\frac14 + \\cdots$ sonsuz toplamı nedir?",
       "cozum": "$a_1 = 2$, $r = \\frac12$: $S = \\frac{2}{1 - 1/2} = 4$."
      }
     ],
     "ozet": [
      "Aritmetik: $a_n=a_1+(n-1)d$, $S_n=\\frac n2(a_1+a_n)$.",
      "Geometrik: $a_n=a_1r^{n-1}$; $|r|<1$ ise $S=\\frac{a_1}{1-r}$.",
      "Yakınsak dizi: $\\lim a_n=L$."
     ]
    }
   },
   {
    "id": "k2",
    "code": "2.2",
    "title": {
     "tr": "Toplam sembolü, seriler ve dizilerin uygulamaları",
     "en": "Summation notation, series and applications of sequences"
    },
    "content": {
     "anlatim": "# Toplam Sembolü\n\n$$\\sum_{k=1}^{n} a_k = a_1 + a_2 + \\dots + a_n$$\n**Özellikler:**\n- $\\sum_{k=1}^{n} c = n\\cdot c$ · $\\sum (a_k \\pm b_k) = \\sum a_k \\pm \\sum b_k$ · $\\sum c\\,a_k = c\\sum a_k$\n\n**Bilinen toplamlar:**\n- $\\displaystyle\\sum_{k=1}^{n} k = \\frac{n(n+1)}{2}$ · $\\displaystyle\\sum_{k=1}^{n} k^2 = \\frac{n(n+1)(2n+1)}{6}$ · $\\displaystyle\\sum_{k=1}^{n} k^3 = \\left[\\frac{n(n+1)}{2}\\right]^2$\n\n# Aritmetik ve Geometrik Seri\n\n| | Aritmetik ($d$ ortak fark) | Geometrik ($r$ ortak çarpan) |\n|---|---|---|\n| Genel terim | $a_n = a_1 + (n-1)d$ | $a_n = a_1 r^{n-1}$ |\n| İlk $n$ terim toplamı | $S_n = \\dfrac{n(a_1 + a_n)}{2}$ | $S_n = a_1\\dfrac{r^n - 1}{r - 1}$ |\n| Sonsuz toplam | — | $\\lvert r\\rvert < 1$ ise $S = \\dfrac{a_1}{1 - r}$ |\n\n# Uygulamalar\n\n- **Bileşik faiz:** $A = P(1 + i)^n$ (geometrik dizi)\n- **Nüfus/bakteri artışı**, **ilaç yarılanması** (geometrik); **eşit taksitle birikim** (aritmetik)\n- $0{,}\\overline{3} = \\dfrac{3}{10} + \\dfrac{3}{100} + \\dots = \\dfrac{0{,}3}{1 - 0{,}1} = \\dfrac13$",
     "ornekler": [
      {
       "soru": "$\\displaystyle\\sum_{k=1}^{20} (2k + 1)$ toplamı kaçtır?",
       "cozum": "$2\\cdot\\frac{20\\cdot21}{2} + 20 = 420 + 20 = 440$."
      },
      {
       "soru": "İlk terimi $8$, ortak çarpanı $\\frac12$ olan sonsuz geometrik serinin toplamı kaçtır?",
       "cozum": "$S = \\frac{8}{1 - \\frac12} = 16$."
      }
     ],
     "ozet": [
      "$\\sum k = n(n+1)/2$, $\\sum k^2 = n(n+1)(2n+1)/6$.",
      "Geometrik toplam $a_1(r^n - 1)/(r - 1)$.",
      "Sonsuz geometrik seri $\\lvert r\\rvert<1$ ise $a_1/(1-r)$."
     ]
    }
   }
  ]
 },
 {
  "id": "u3",
  "name": {
   "tr": "3. Ünite: Trigonometri",
   "en": "Unit 3: Trigonometry"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "3.1",
    "title": {
     "tr": "Toplam–fark, iki kat açı ve dönüşüm formülleri",
     "en": "Sum–difference, double-angle and transformation formulas"
    },
    "content": {
     "anlatim": "# Toplam–Fark Formülleri\n\n$$\\sin(A \\pm B) = \\sin A\\cos B \\pm \\cos A\\sin B$$\n$$\\cos(A \\pm B) = \\cos A\\cos B \\mp \\sin A\\sin B$$\n$$\\tan(A \\pm B) = \\frac{\\tan A \\pm \\tan B}{1 \\mp \\tan A\\tan B}$$\n\n**Örnek:** $\\sin 75° = \\sin(45° + 30°) = \\dfrac{\\sqrt2}{2}\\cdot\\dfrac{\\sqrt3}{2} + \\dfrac{\\sqrt2}{2}\\cdot\\dfrac12 = \\dfrac{\\sqrt6 + \\sqrt2}{4}$.\n\n# İki Kat Açı Formülleri\n\n$$\\sin 2A = 2\\sin A\\cos A$$\n$$\\cos 2A = \\cos^2 A - \\sin^2 A = 2\\cos^2 A - 1 = 1 - 2\\sin^2 A$$\n$$\\tan 2A = \\frac{2\\tan A}{1 - \\tan^2 A}$$\n\n# Yarım Açı (Kuvvet Azaltma)\n\n$$\\sin^2 A = \\frac{1 - \\cos 2A}{2} \\qquad \\cos^2 A = \\frac{1 + \\cos 2A}{2}$$\n\n# Ters Dönüşüm (Çarpım → Toplam)\n\n$$\\sin A\\cos B = \\tfrac12[\\sin(A+B) + \\sin(A-B)]$$\n$$\\cos A\\cos B = \\tfrac12[\\cos(A+B) + \\cos(A-B)] \\qquad \\sin A\\sin B = \\tfrac12[\\cos(A-B) - \\cos(A+B)]$$\n\n**Temel özdeşlikler (hatırlatma):** $\\sin^2x + \\cos^2x = 1$, $\\tan x = \\dfrac{\\sin x}{\\cos x}$, $1 + \\tan^2 x = \\dfrac{1}{\\cos^2 x}$.",
     "ornekler": [
      {
       "soru": "$\\sin A = \\frac35$ ve $A$ dar açı ise $\\sin 2A$ ve $\\cos 2A$ nedir?",
       "cozum": "$\\cos A = \\frac45$. $\\sin 2A = 2\\cdot\\frac35\\cdot\\frac45 = \\frac{24}{25}$; $\\cos 2A = 1 - 2\\cdot\\frac{9}{25} = \\frac{7}{25}$."
      },
      {
       "soru": "$\\cos 15°$ değerini bulunuz.",
       "cozum": "$\\cos(45° - 30°) = \\frac{\\sqrt2}{2}\\cdot\\frac{\\sqrt3}{2} + \\frac{\\sqrt2}{2}\\cdot\\frac12 = \\frac{\\sqrt6 + \\sqrt2}{4}$."
      }
     ],
     "ozet": [
      "$\\sin(A\\pm B)$, $\\cos(A\\pm B)$, $\\tan(A\\pm B)$.",
      "$\\sin2A=2\\sin A\\cos A$; $\\cos2A$ üç biçim.",
      "Yarım açı ve çarpım–toplam formülleri."
     ]
    }
   },
   {
    "id": "k2",
    "code": "3.2",
    "title": {
     "tr": "Trigonometrik denklemler",
     "en": "Trigonometric equations"
    },
    "content": {
     "anlatim": "# Temel Denklemlerin Genel Çözümleri ($k \\in \\mathbb{Z}$)\n\n| Denklem | Genel çözüm |\n|---|---|\n| $\\sin x = \\sin\\alpha$ | $x = \\alpha + 2k\\pi$ **veya** $x = \\pi - \\alpha + 2k\\pi$ |\n| $\\cos x = \\cos\\alpha$ | $x = \\alpha + 2k\\pi$ **veya** $x = -\\alpha + 2k\\pi$ |\n| $\\tan x = \\tan\\alpha$ | $x = \\alpha + k\\pi$ |\n| $\\cot x = \\cot\\alpha$ | $x = \\alpha + k\\pi$ |\n\n- $\\sin x = a$ ve $\\cos x = a$ için **$|a| \\le 1$** olmalı; aksi hâlde çözüm yoktur.\n- Özel durumlar: $\\sin x = 0 \\Rightarrow x = k\\pi$; $\\cos x = 0 \\Rightarrow x = \\dfrac\\pi2 + k\\pi$; $\\sin x = 1 \\Rightarrow x = \\dfrac\\pi2 + 2k\\pi$.\n\n# Yöntemler\n\n- **Çarpanlara ayırma:** $\\sin x\\cos x - \\sin x = 0 \\Rightarrow \\sin x(\\cos x - 1) = 0$.\n- **Değişken değiştirme:** $2\\sin^2 x - 3\\sin x + 1 = 0 \\Rightarrow t = \\sin x$.\n- **Özdeşlik kullanma:** $\\cos 2x$ ifadesini $1 - 2\\sin^2x$ ile yazmak.\n- Belirli bir aralık sorulursa (ör. $[0, 2\\pi)$) yalnızca o aralıktaki kökler yazılır.",
     "ornekler": [
      {
       "soru": "$[0, 2\\pi)$ aralığında $2\\sin^2 x - 3\\sin x + 1 = 0$ denklemini çözünüz.",
       "cozum": "$t = \\sin x$: $2t^2 - 3t + 1 = 0 \\Rightarrow t = 1$ ya da $t = \\frac12$. $\\sin x = 1 \\Rightarrow x = \\frac\\pi2$; $\\sin x = \\frac12 \\Rightarrow x = \\frac\\pi6, \\frac{5\\pi}{6}$. Çözüm: $\\left\\{\\frac\\pi6, \\frac\\pi2, \\frac{5\\pi}6\\right\\}$."
      },
      {
       "soru": "$\\cos 2x = \\frac12$ denkleminin genel çözümü nedir?",
       "cozum": "$2x = \\pm\\frac\\pi3 + 2k\\pi \\Rightarrow x = \\pm\\frac\\pi6 + k\\pi$."
      }
     ],
     "ozet": [
      "$\\sin x=\\sin\\alpha$: $\\alpha+2k\\pi$ ya da $\\pi-\\alpha+2k\\pi$.",
      "$\\cos x=\\cos\\alpha$: $\\pm\\alpha+2k\\pi$; $\\tan$: $\\alpha+k\\pi$.",
      "Çarpanlara ayırma, değişken değiştirme, aralık kontrolü."
     ]
    }
   },
   {
    "id": "k3",
    "code": "3.3",
    "title": {
     "tr": "Ters trigonometrik fonksiyonlar ve trigonometrik fonksiyonların grafikleri",
     "en": "Inverse trigonometric functions and graphs of trigonometric functions"
    },
    "content": {
     "anlatim": "# Grafikler ve Periyot\n\n| Fonksiyon | Periyot | Görüntü kümesi |\n|---|---|---|\n| $\\sin x$, $\\cos x$ | $2\\pi$ | $[-1, 1]$ |\n| $\\tan x$, $\\cot x$ | $\\pi$ | $\\mathbb{R}$ |\n\n$f(x) = a\\sin(bx + c) + d$ için: **genlik** $\\lvert a\\rvert$, **periyot** $\\dfrac{2\\pi}{\\lvert b\\rvert}$, **en büyük değer** $\\lvert a\\rvert + d$, **en küçük değer** $-\\lvert a\\rvert + d$.\n- $\\tan(bx)$'in periyodu $\\dfrac{\\pi}{\\lvert b\\rvert}$.\n- $\\sin^n$ ve $\\cos^n$: $n$ **çift** ise periyot $\\pi$, **tek** ise $2\\pi$.\n\n# Ters Fonksiyonlar (tanım aralıkları kısıtlanarak)\n\n| Fonksiyon | Tanım kümesi | Görüntü kümesi |\n|---|---|---|\n| $\\arcsin x$ | $[-1, 1]$ | $\\left[-\\dfrac\\pi2, \\dfrac\\pi2\\right]$ |\n| $\\arccos x$ | $[-1, 1]$ | $[0, \\pi]$ |\n| $\\arctan x$ | $\\mathbb{R}$ | $\\left(-\\dfrac\\pi2, \\dfrac\\pi2\\right)$ |\n\n- $\\arcsin\\dfrac12 = \\dfrac\\pi6$, $\\arccos\\left(-\\dfrac12\\right) = \\dfrac{2\\pi}{3}$, $\\arctan 1 = \\dfrac\\pi4$\n- $\\arcsin x + \\arccos x = \\dfrac\\pi2$\n- $\\sin(\\arcsin x) = x$, ama $\\arcsin(\\sin x) = x$ yalnızca $x \\in \\left[-\\frac\\pi2, \\frac\\pi2\\right]$ için.",
     "ornekler": [
      {
       "soru": "$f(x) = 3\\cos(2x) - 1$ fonksiyonunun periyodunu, en büyük ve en küçük değerini bulunuz.",
       "cozum": "Periyot $\\frac{2\\pi}{2} = \\pi$; en büyük $3 - 1 = 2$, en küçük $-3 - 1 = -4$."
      },
      {
       "soru": "$\\cos\\left(\\arcsin\\dfrac35\\right)$ değeri kaçtır?",
       "cozum": "$\\arcsin\\frac35 = \\theta$ ise $\\sin\\theta = \\frac35$, $\\theta \\in [-\\frac\\pi2, \\frac\\pi2]$ → $\\cos\\theta = \\frac45$ (pozitif)."
      }
     ],
     "ozet": [
      "$a\\sin(bx+c)+d$: genlik $\\lvert a\\rvert$, periyot $2\\pi/\\lvert b\\rvert$.",
      "arcsin görüntüsü $[-\\pi/2, \\pi/2]$, arccos görüntüsü $[0, \\pi]$.",
      "$\\arcsin x + \\arccos x = \\pi/2$."
     ]
    }
   }
  ]
 },
 {
  "id": "u4",
  "name": {
   "tr": "4. Ünite: Dönüşümler",
   "en": "Unit 4: Transformations"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "4.1",
    "title": {
     "tr": "Analitik düzlemde öteleme, yansıma, dönme ve ölçekleme",
     "en": "Translation, reflection, rotation and dilation"
    },
    "content": {
     "anlatim": "# Öteleme\n\n$$(x, y) \\to (x + a,\\ y + b)$$\nŞekil kaymaz, boyut ve yönü değişmez. **Fonksiyonlarda:** $y = f(x - a) + b$ → grafik **sağa $a$, yukarı $b$** ötelenir.\n\n# Yansıma (Simetri)\n\n| Eksene / doğruya göre | Görüntü |\n|---|---|\n| $x$ ekseni | $(x, -y)$ |\n| $y$ ekseni | $(-x, y)$ |\n| Orijin | $(-x, -y)$ |\n| $y = x$ doğrusu | $(y, x)$ |\n| $y = -x$ doğrusu | $(-y, -x)$ |\n| $x = k$ doğrusu | $(2k - x, y)$ |\n| $y = k$ doğrusu | $(x, 2k - y)$ |\n\n**Fonksiyonlarda:** $y = -f(x)$ → $x$ eksenine göre; $y = f(-x)$ → $y$ eksenine göre yansıma.\n\n# Dönme (Orijin etrafında, saat yönünün tersine $\\theta$)\n\n$$x' = x\\cos\\theta - y\\sin\\theta \\qquad y' = x\\sin\\theta + y\\cos\\theta$$\n| Açı | Görüntü |\n|---|---|\n| $90°$ | $(-y, x)$ |\n| $180°$ | $(-x, -y)$ |\n| $270°$ | $(y, -x)$ |\n\n# Ölçekleme (Orijin merkezli homoteti)\n\n$$(x, y) \\to (kx,\\ ky)$$\n- $|k| > 1$ **büyütme**, $0 < |k| < 1$ **küçültme**; $k < 0$ ise ayrıca orijine göre yansıma.\n- Uzunluklar $|k|$, alanlar $k^2$ katına çıkar.\n\n**İzometri:** Öteleme, yansıma ve dönme uzunlukları ve açıları **korur**; ölçekleme yalnızca açıları korur (benzer şekil).",
     "ornekler": [
      {
       "soru": "$A(3, -2)$ noktasının orijin etrafında $90°$ döndürülmesiyle ve $y = x$ doğrusuna göre yansımasıyla elde edilen görüntüler nedir?",
       "cozum": "$90°$ dönme: $(-y, x) = (2, 3)$. $y = x$ yansıması: $(y, x) = (-2, 3)$."
      },
      {
       "soru": "$y = x^2$ parabolü 2 birim sağa, 3 birim aşağı ötelenirse denklem ne olur?",
       "cozum": "$y = (x - 2)^2 - 3$."
      }
     ],
     "ozet": [
      "Öteleme $(x+a,y+b)$; $f(x-a)+b$ sağa ve yukarı.",
      "Yansıma: $x$ ekseni $(x,-y)$, $y=x$ $(y,x)$.",
      "Dönme $90°$: $(-y,x)$; ölçekleme $(kx,ky)$."
     ]
    }
   }
  ]
 },
 {
  "id": "u5",
  "name": {
   "tr": "5. Ünite: Türev",
   "en": "Unit 5: Derivatives"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "5.1",
    "title": {
     "tr": "Limit ve süreklilik",
     "en": "Limits and continuity"
    },
    "content": {
     "anlatim": "# Limit\n\n$x$, $a$'ya yaklaşırken $f(x)$ değerleri $L$'ye yaklaşıyorsa $\\lim\\limits_{x\\to a} f(x) = L$. $f(a)$'nın tanımlı olması **gerekmez**.\n\n**Sağdan ve soldan limit:** $\\lim\\limits_{x\\to a^+} f(x)$, $\\lim\\limits_{x\\to a^-} f(x)$. Limitin var olması için **ikisi de var ve eşit** olmalıdır.\n\n# Limit Özellikleri\n\nLimitler toplama, çıkarma, çarpma, bölmeye (payda limiti ≠ 0) dağılır. Polinomlarda $\\lim\\limits_{x\\to a} p(x) = p(a)$.\n\n# Belirsizlikler\n\n$\\dfrac00$, $\\dfrac\\infty\\infty$, $0\\cdot\\infty$, $\\infty - \\infty$ vb.\n- **Çarpanlara ayırıp sadeleştirme:** $\\lim\\limits_{x\\to2}\\dfrac{x^2-4}{x-2} = \\lim\\limits_{x\\to2}(x+2) = 4$.\n- **Eşlenikle çarpma:** köklü ifadelerde.\n- **Sonsuzda limit:** En büyük dereceli terimlere bakılır: $\\lim\\limits_{x\\to\\infty}\\dfrac{3x^2+1}{x^2-5} = 3$.\n- **Özel limit:** $\\lim\\limits_{x\\to0}\\dfrac{\\sin x}{x} = 1$.\n- **L'Hospital kuralı** (ileri düzey): $\\dfrac00$ ya da $\\dfrac\\infty\\infty$ ise $\\lim\\dfrac{f}{g} = \\lim\\dfrac{f'}{g'}$.\n\n# Süreklilik\n\n$f$, $x = a$'da süreklidir ⟺\n1. $f(a)$ tanımlı,\n2. $\\lim\\limits_{x\\to a} f(x)$ var,\n3. $\\lim\\limits_{x\\to a} f(x) = f(a)$.\n\nPolinom, üstel, sinüs ve kosinüs fonksiyonları her yerde süreklidir; rasyonel fonksiyonlar paydayı sıfır yapan noktalarda süreksizdir. Grafikte **kopukluk, sıçrama, boşluk** süreksizliği gösterir.",
     "ornekler": [
      {
       "soru": "$f(x) = \\begin{cases} x^2 + a, & x < 1 \\\\ 3x - 1, & x \\ge 1 \\end{cases}$ fonksiyonu $x = 1$'de sürekli ise $a$ nedir?",
       "cozum": "Soldan limit $1 + a$, sağdan limit ve $f(1) = 2$. Süreklilik için $1 + a = 2 \\Rightarrow a = 1$."
      },
      {
       "soru": "$\\lim\\limits_{x\\to3}\\dfrac{x^2 - 9}{x^2 - 3x}$ limitini hesaplayınız.",
       "cozum": "$\\frac{(x-3)(x+3)}{x(x-3)} = \\frac{x+3}{x} \\to \\frac{6}{3} = 2$."
      }
     ],
     "ozet": [
      "Limit için sağdan ve soldan limit eşit olmalı.",
      "$\\frac00$ belirsizliği: çarpanlara ayır, sadeleştir.",
      "Süreklilik: f(a) tanımlı, limit var ve f(a)'ya eşit."
     ]
    }
   },
   {
    "id": "k2",
    "code": "5.2",
    "title": {
     "tr": "Anlık değişim oranı, türev tanımı ve türev kuralları",
     "en": "Instantaneous rate of change and differentiation rules"
    },
    "content": {
     "anlatim": "# Türevin Tanımı\n\n$$f'(a) = \\lim_{h\\to0}\\frac{f(a+h) - f(a)}{h}$$\n- **Anlık değişim oranı**; grafiğin $x = a$ noktasındaki **teğetinin eğimi**.\n- Fizikte: konumun türevi **hız**, hızın türevi **ivme**.\n- **Teğet doğrusu:** $y - f(a) = f'(a)(x - a)$.\n- Türevli fonksiyon süreklidir; ancak sürekli her fonksiyon türevli değildir ($|x|$, $x = 0$'da **kırılma** noktası).\n\n# Türev Kuralları\n\n| Fonksiyon | Türev |\n|---|---|\n| $c$ | $0$ |\n| $x^n$ | $nx^{n-1}$ |\n| $e^x$ | $e^x$ |\n| $a^x$ | $a^x\\ln a$ |\n| $\\ln x$ | $\\dfrac1x$ |\n| $\\log_a x$ | $\\dfrac{1}{x\\ln a}$ |\n| $\\sin x$ | $\\cos x$ |\n| $\\cos x$ | $-\\sin x$ |\n| $\\tan x$ | $1 + \\tan^2 x = \\dfrac{1}{\\cos^2x}$ |\n\n**İşlem kuralları:**\n$$(u \\pm v)' = u' \\pm v' \\qquad (uv)' = u'v + uv' \\qquad \\left(\\frac uv\\right)' = \\frac{u'v - uv'}{v^2}$$\n$$\\text{Zincir kuralı: } [f(g(x))]' = f'(g(x))\\cdot g'(x)$$",
     "ornekler": [
      {
       "soru": "$f(x) = (x^2 + 1)^5$ ise $f'(x)$ nedir?",
       "cozum": "Zincir kuralı: $f'(x) = 5(x^2+1)^4 \\cdot 2x = 10x(x^2+1)^4$."
      },
      {
       "soru": "$f(x) = x^3 - 2x$ eğrisine $x = 1$ noktasında çizilen teğetin denklemi nedir?",
       "cozum": "$f(1) = -1$, $f'(x) = 3x^2 - 2 \\Rightarrow f'(1) = 1$. Teğet: $y + 1 = 1(x - 1) \\Rightarrow y = x - 2$."
      }
     ],
     "ozet": [
      "$f'(a)$ = teğetin eğimi = anlık değişim oranı.",
      "$(x^n)'=nx^{n-1}$, $(e^x)'=e^x$, $(\\ln x)'=1/x$.",
      "Çarpım, bölüm ve zincir kuralı."
     ]
    }
   },
   {
    "id": "k3",
    "code": "5.3",
    "title": {
     "tr": "Türevin uygulamaları: artan–azalan, ekstremum, optimizasyon",
     "en": "Applications of derivatives"
    },
    "content": {
     "anlatim": "# Artanlık ve Azalanlık\n\n- $f'(x) > 0$ olan aralıkta $f$ **artan**, $f'(x) < 0$ olan aralıkta **azalandır**.\n- $f'(c) = 0$ ya da $f'(c)$ tanımsız olan noktalar **kritik noktalardır**.\n\n# Ekstremum Noktaları\n\n**Birinci türev testi:** Kritik noktada $f'$ işareti\n- $+ \\to -$ değişiyorsa **yerel maksimum**,\n- $- \\to +$ değişiyorsa **yerel minimum**,\n- değişmiyorsa ekstremum yok.\n\n**İkinci türev testi:** $f'(c) = 0$ ve\n- $f''(c) < 0$ → **yerel maksimum**, $f''(c) > 0$ → **yerel minimum**.\n\n**Büküm (dönüm) noktası:** $f''$'nün işaret değiştirdiği nokta; $f'' > 0$ → **konveks (çukur yukarı)**, $f'' < 0$ → **konkav**.\n\n**Kapalı aralıkta mutlak ekstremum:** Kritik noktalardaki ve **uç noktalardaki** değerler karşılaştırılır.\n\n# Grafik Çizimi Adımları\n\nTanım kümesi → eksenleri kesim noktaları → asimptotlar → $f'$ ile artan–azalan ve ekstremumlar → $f''$ ile büküm → değişim tablosu → grafik.\n\n# Optimizasyon (En Büyük / En Küçük Değer Problemleri)\n\n1. Optimize edilecek büyüklüğü tek değişkenli fonksiyon olarak yaz.\n2. Türevini sıfıra eşitle, kritik noktaları bul.\n3. Uç noktaları ve fiziksel koşulları kontrol et.\n\n**İlgili oranlar:** Zamana göre değişen büyüklükler arasındaki türev ilişkileri (balon şişirme, merdiven kayması).",
     "ornekler": [
      {
       "soru": "$f(x) = x^3 - 3x^2 - 9x + 5$ fonksiyonunun yerel ekstremumlarını bulunuz.",
       "cozum": "$f'(x) = 3x^2 - 6x - 9 = 3(x-3)(x+1) = 0 \\Rightarrow x = -1, 3$. $f''(x) = 6x - 6$: $f''(-1) = -12 < 0$ → **yerel max** $f(-1) = 10$; $f''(3) = 12 > 0$ → **yerel min** $f(3) = -22$."
      },
      {
       "soru": "Kenar uzunluğu 12 cm olan kare kartonun köşelerinden $x$ cm'lik kareler kesilip üstü açık kutu yapılıyor. Hacim en fazla kaç cm³ olur?",
       "cozum": "$V(x) = x(12-2x)^2$, $0<x<6$. $V'(x) = (12-2x)(12-6x) = 0 \\Rightarrow x = 2$. $V(2) = 2 \\cdot 64 = 128$ cm³."
      }
     ],
     "ozet": [
      "f' > 0 artan, f' < 0 azalan.",
      "f'' < 0 yerel max, f'' > 0 yerel min.",
      "Optimizasyon: fonksiyon kur, türevi sıfırla, uç noktaları kontrol et."
     ]
    }
   },
   {
    "id": "k4",
    "code": "5.4",
    "title": {
     "tr": "Türev ile grafik çizimi ve asimptotlar",
     "en": "Curve sketching with derivatives and asymptotes"
    },
    "content": {
     "anlatim": "# Grafik Çizim Adımları\n\n1. **Tanım kümesi** ve eksenleri kestiği noktalar.\n2. **Asimptotlar:**\n   - **Düşey:** paydayı sıfır yapan (payı yapmayan) $x = a$.\n   - **Yatay:** $\\displaystyle\\lim_{x\\to\\pm\\infty} f(x) = L$ ise $y = L$.\n   - **Eğik:** pay derecesi paydanınkinden **bir fazla** ise bölme yapılır; bölüm eğik asimptottur.\n3. **$f'(x)$:** işaret tablosu → artan/azalan aralıklar, **yerel ekstremumlar**.\n4. **$f''(x)$:** işaret tablosu → **konkavlık** (çukurluk) ve **dönüm noktaları**.\n5. Tablo birleştirilip grafik çizilir.\n\n# İkinci Türevin Yorumu\n\n| $f''(x)$ | Grafik |\n|---|---|\n| $> 0$ | **Yukarı bükey** (konveks, ∪) |\n| $< 0$ | **Aşağı bükey** (konkav, ∩) |\n| İşaret değiştirir | **Dönüm (büküm) noktası** |\n\n- **İkinci türev testi:** $f'(a) = 0$ ve $f''(a) > 0$ → **yerel minimum**; $f''(a) < 0$ → **yerel maksimum**.\n\n# Rasyonel Fonksiyonlarda Yatay Asimptot\n\n$\\dfrac{P(x)}{Q(x)}$: der$P <$ der$Q$ → $y = 0$; dereceler eşit → $y = \\dfrac{\\text{baş katsayı}_P}{\\text{baş katsayı}_Q}$.",
     "ornekler": [
      {
       "soru": "$f(x) = \\dfrac{2x + 3}{x - 1}$ fonksiyonunun asimptotlarını bulunuz.",
       "cozum": "Düşey: $x = 1$; dereceler eşit → yatay: $y = \\frac21 = 2$."
      },
      {
       "soru": "$f(x) = x^3 - 3x^2 + 2$ fonksiyonunun dönüm noktasının apsisi kaçtır?",
       "cozum": "$f'(x) = 3x^2 - 6x$, $f''(x) = 6x - 6 = 0 \\Rightarrow x = 1$; $f''$ burada işaret değiştirir → dönüm noktası $x = 1$."
      }
     ],
     "ozet": [
      "Düşey asimptot: paydanın kökü; yatay: sonsuzdaki limit.",
      "$f''>0$ yukarı bükey, $f''<0$ aşağı bükey.",
      "$f'(a)=0$, $f''(a)>0$ → yerel minimum."
     ]
    }
   }
  ]
 },
 {
  "id": "u6",
  "name": {
   "tr": "6. Ünite: İntegral",
   "en": "Unit 6: Integrals"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "6.1",
    "title": {
     "tr": "Belirsiz integral ve integral alma yöntemleri",
     "en": "Indefinite integrals and integration techniques"
    },
    "content": {
     "anlatim": "# Tanım\n\n$F'(x) = f(x)$ ise\n$$\\int f(x)\\,dx = F(x) + C$$\nİntegral, **türevin tersi** işlemidir; $C$ **integral sabitidir** (sonsuz sayıda ilkel fonksiyon).\n\n# Temel Formüller\n\n| İntegral | Sonuç |\n|---|---|\n| $\\int x^n\\,dx$ | $\\dfrac{x^{n+1}}{n+1} + C\\ (n \\neq -1)$ |\n| $\\int \\dfrac1x\\,dx$ | $\\ln\\lvert x \\rvert + C$ |\n| $\\int e^x\\,dx$ | $e^x + C$ |\n| $\\int a^x\\,dx$ | $\\dfrac{a^x}{\\ln a} + C$ |\n| $\\int \\sin x\\,dx$ | $-\\cos x + C$ |\n| $\\int \\cos x\\,dx$ | $\\sin x + C$ |\n| $\\int \\dfrac{1}{\\cos^2x}\\,dx$ | $\\tan x + C$ |\n\n**Özellikler:** $\\int[f \\pm g]\\,dx = \\int f\\,dx \\pm \\int g\\,dx$; $\\int k\\,f(x)\\,dx = k\\int f(x)\\,dx$.\n\n# Değişken Değiştirme\n\nİntegrand içinde bir fonksiyon ve onun türevi varsa: $u = g(x)$, $du = g'(x)\\,dx$.\n$$\\int 2x\\,(x^2+1)^3\\,dx \\xrightarrow{u = x^2+1} \\int u^3\\,du = \\frac{(x^2+1)^4}{4} + C$$\n\n# Kısmi İntegrasyon (ileri düzey)\n\n$$\\int u\\,dv = uv - \\int v\\,du$$\n**Örnek:** $\\int x e^x\\,dx = xe^x - e^x + C$.",
     "ornekler": [
      {
       "soru": "$\\int (3x^2 - 4x + 5)\\,dx$ integralini hesaplayınız.",
       "cozum": "$x^3 - 2x^2 + 5x + C$."
      },
      {
       "soru": "$\\int \\cos x \\cdot e^{\\sin x}\\,dx$ integralini bulunuz.",
       "cozum": "$u = \\sin x$, $du = \\cos x\\,dx$: $\\int e^u\\,du = e^{\\sin x} + C$."
      }
     ],
     "ozet": [
      "$\\int f\\,dx=F+C$, $F'=f$.",
      "$\\int x^n\\,dx=\\frac{x^{n+1}}{n+1}+C$; $\\int\\frac1x\\,dx=\\ln|x|+C$.",
      "Değişken değiştirme: fonksiyon ve türevi birlikte."
     ]
    }
   },
   {
    "id": "k2",
    "code": "6.2",
    "title": {
     "tr": "Belirli integral, alan ve hacim",
     "en": "Definite integrals, area and volume"
    },
    "content": {
     "anlatim": "# Riemann Toplamı ve Belirli İntegral\n\nEğri altındaki alan, ince dikdörtgenlerin alanları toplamının limiti olarak bulunur. Bu limit **belirli integraldir**.\n\n# Analizin Temel Teoremi (Newton–Leibniz)\n\n$$\\int_a^b f(x)\\,dx = F(b) - F(a) = \\Big[F(x)\\Big]_a^b$$\n\n**Özellikler:**\n- $\\int_a^a f\\,dx = 0$, $\\;\\int_a^b f\\,dx = -\\int_b^a f\\,dx$\n- $\\int_a^b f\\,dx = \\int_a^c f\\,dx + \\int_c^b f\\,dx$\n- $f(x) \\ge 0$ ise $\\int_a^b f\\,dx \\ge 0$.\n\n# Alan Hesabı\n\n- $f(x) \\ge 0$ ise eğri ile $x$ ekseni arasındaki alan $\\int_a^b f(x)\\,dx$.\n- Eğri $x$ ekseninin **altında** ise integral **negatif** çıkar; alan için **mutlak değer** alınır, işaret değiştiren aralıklar ayrı hesaplanır.\n- **İki eğri arasındaki alan:** $$A = \\int_a^b |f(x) - g(x)|\\,dx \\quad (\\text{üstteki} - \\text{alttaki})$$\n\n# Ortalama Değer\n\n$[a, b]$ aralığında $f$'nin ortalama değeri: $\\dfrac{1}{b-a}\\displaystyle\\int_a^b f(x)\\,dx$.\n\n# Dönel Cisim Hacmi\n\n$y = f(x)$ eğrisinin $[a, b]$'de $x$ ekseni etrafında döndürülmesiyle oluşan cismin hacmi (**disk yöntemi**):\n$$V = \\pi\\int_a^b [f(x)]^2\\,dx$$\nİki eğri arasındaki bölge döndürülürse (**pul yöntemi**): $V = \\pi\\int_a^b \\left(R^2 - r^2\\right)dx$.",
     "ornekler": [
      {
       "soru": "$\\int_0^2 (3x^2 + 1)\\,dx$ değerini hesaplayınız.",
       "cozum": "$\\big[x^3 + x\\big]_0^2 = 8 + 2 = 10$."
      },
      {
       "soru": "$y = x^2$ ve $y = 2x$ eğrileri arasında kalan alan nedir?",
       "cozum": "Kesişim: $x^2 = 2x \\Rightarrow x = 0, 2$. $[0,2]$'de $2x \\ge x^2$: $A = \\int_0^2 (2x - x^2)\\,dx = \\left[x^2 - \\frac{x^3}{3}\\right]_0^2 = 4 - \\frac83 = \\frac43$."
      },
      {
       "soru": "$y = \\sqrt{x}$, $0 \\le x \\le 4$ eğrisinin $x$ ekseni etrafında döndürülmesiyle oluşan cismin hacmi?",
       "cozum": "$V = \\pi\\int_0^4 x\\,dx = \\pi\\left[\\frac{x^2}{2}\\right]_0^4 = 8\\pi$."
      }
     ],
     "ozet": [
      "$\\int_a^bf\\,dx=F(b)-F(a)$.",
      "Alan: üstteki − alttaki; eksen altı için mutlak değer.",
      "Dönel hacim $V=\\pi\\int_a^b f^2\\,dx$."
     ]
    }
   },
   {
    "id": "k3",
    "code": "6.3",
    "title": {
     "tr": "Riemann toplamı ve belirli integralin özellikleri",
     "en": "Riemann sums and properties of the definite integral"
    },
    "content": {
     "anlatim": "# Riemann Toplamı\n\n$[a, b]$ aralığı $n$ eşit parçaya bölünür ($\\Delta x = \\dfrac{b-a}{n}$); her parçada bir dikdörtgen çizilir:\n$$\\int_a^b f(x)\\,dx = \\lim_{n\\to\\infty} \\sum_{k=1}^{n} f(x_k)\\,\\Delta x$$\n- **Alt toplam** (en küçük yükseklikler) $\\le$ integral $\\le$ **üst toplam**.\n- $n$ arttıkça dikdörtgenlerin toplam alanı eğri altındaki alana **yaklaşır**.\n\n# İntegral Hesabının Temel Teoremi\n\n$F' = f$ ise: $\\displaystyle\\int_a^b f(x)\\,dx = F(b) - F(a)$\n- $\\dfrac{d}{dx}\\displaystyle\\int_a^{x} f(t)\\,dt = f(x)$ · $\\dfrac{d}{dx}\\displaystyle\\int_a^{g(x)} f(t)\\,dt = f(g(x))\\cdot g'(x)$\n\n# Özellikler\n\n- $\\int_a^a f = 0$ · $\\int_a^b f = -\\int_b^a f$\n- $\\int_a^b f + \\int_b^c f = \\int_a^c f$ (aralık birleştirme)\n- $\\int_a^b (f \\pm g) = \\int_a^b f \\pm \\int_a^b g$ · $\\int_a^b k\\,f = k\\int_a^b f$\n- **Tek fonksiyon:** $\\int_{-a}^{a} f = 0$ · **Çift fonksiyon:** $\\int_{-a}^{a} f = 2\\int_0^a f$\n- Parçalı ve **mutlak değerli** fonksiyonlarda integral, kırılma noktalarından bölünerek alınır.",
     "ornekler": [
      {
       "soru": "$\\displaystyle\\int_{-2}^{2} (x^3 + 3x^2)\\,dx$ kaçtır?",
       "cozum": "$x^3$ tek → katkısı 0. $3x^2$ çift: $2\\int_0^2 3x^2\\,dx = 2\\cdot[x^3]_0^2 = 16$."
      },
      {
       "soru": "$F(x) = \\displaystyle\\int_1^{x^2} \\sqrt{t}\\,dt$ ise $F'(2)$ kaçtır?",
       "cozum": "$F'(x) = \\sqrt{x^2}\\cdot2x = 2x\\lvert x\\rvert$; $F'(2) = 8$."
      }
     ],
     "ozet": [
      "Riemann toplamının limiti belirli integraldir.",
      "$\\frac{d}{dx}\\int_a^{g(x)} f = f(g(x))g'(x)$.",
      "Tek fonksiyonda $\\int_{-a}^a f = 0$."
     ]
    }
   }
  ]
 },
 {
  "id": "u7",
  "name": {
   "tr": "7. Ünite: Analitik Geometri — Çember",
   "en": "Unit 7: Analytic Geometry — Circle"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "7.1",
    "title": {
     "tr": "Çemberin analitik incelemesi",
     "en": "Analytic study of the circle"
    },
    "content": {
     "anlatim": "# Standart Denklem\n\nMerkezi $M(a, b)$, yarıçapı $r$ olan çember:\n$$(x - a)^2 + (y - b)^2 = r^2$$\nOrijin merkezli: $x^2 + y^2 = r^2$.\n\n# Genel Denklem\n\n$$x^2 + y^2 + Dx + Ey + F = 0$$\n$$M\\left(-\\frac D2,\\ -\\frac E2\\right) \\qquad r = \\frac12\\sqrt{D^2 + E^2 - 4F}$$\n- $D^2 + E^2 - 4F > 0$ → **gerçek çember**, $= 0$ → **nokta çember**, $< 0$ → çember **belirtmez**.\n- $x^2$ ve $y^2$ katsayıları **eşit** olmalı, $xy$ terimi **olmamalı**.\n\n**Özel durumlar:** $x$ eksenine teğet → $r = |b|$; $y$ eksenine teğet → $r = |a|$; iki eksene teğet → $|a| = |b| = r$.\n\n# Nokta ile Çemberin Durumu\n\n$|PM|$ ile $r$ karşılaştırılır: $|PM| < r$ içte, $= r$ üzerinde, $> r$ dışta.\n\n# Doğru ile Çemberin Durumu\n\nMerkezin doğruya uzaklığı $d = \\dfrac{|Ax_0 + By_0 + C|}{\\sqrt{A^2 + B^2}}$:\n| Durum | Ölçüt | Kesişim denkleminde $\\Delta$ |\n|---|---|---|\n| İki noktada keser | $d < r$ | $\\Delta > 0$ |\n| **Teğet** | $d = r$ | $\\Delta = 0$ |\n| Kesişmez | $d > r$ | $\\Delta < 0$ |\n\nTeğet, değme noktasındaki yarıçapa **diktir**.\n\n# İki Çemberin Durumu ($d$: merkezler arası uzaklık)\n\n| Durum | Ölçüt |\n|---|---|\n| Ayrık (dışta) | $d > r_1 + r_2$ |\n| Dıştan teğet | $d = r_1 + r_2$ |\n| İki noktada kesişir | $\\lvert r_1 - r_2\\rvert < d < r_1 + r_2$ |\n| İçten teğet | $d = \\lvert r_1 - r_2\\rvert$ |\n| Biri diğerinin içinde | $d < \\lvert r_1 - r_2\\rvert$ |",
     "ornekler": [
      {
       "soru": "$x^2 + y^2 - 6x + 4y - 12 = 0$ çemberinin merkezi ve yarıçapı nedir?",
       "cozum": "$M(3, -2)$; $r = \\frac12\\sqrt{36 + 16 + 48} = \\frac12\\sqrt{100} = 5$."
      },
      {
       "soru": "Merkezi $(1, 2)$ olan ve $3x + 4y + 9 = 0$ doğrusuna teğet olan çemberin denklemi nedir?",
       "cozum": "$r = d = \\frac{|3 + 8 + 9|}{5} = 4$. Denklem: $(x-1)^2 + (y-2)^2 = 16$."
      }
     ],
     "ozet": [
      "$(x-a)^2+(y-b)^2=r^2$.",
      "Genel denklem: $M(-D/2,-E/2)$.",
      "Doğru: d<r keser, d=r teğet; iki çember: d ile r₁±r₂ karşılaştır."
     ]
    }
   },
   {
    "id": "k2",
    "code": "7.2",
    "title": {
     "tr": "Çemberin doğruyla durumu, teğet ve kiriş denklemleri",
     "en": "Circle–line position, tangent and chord equations"
    },
    "content": {
     "anlatim": "# Çember Denklemi (hatırlatma)\n\nMerkez $M(a, b)$, yarıçap $r$: $(x - a)^2 + (y - b)^2 = r^2$\nGenel: $x^2 + y^2 + Dx + Ey + F = 0$ → $M\\left(-\\dfrac D2, -\\dfrac E2\\right)$, $r = \\dfrac12\\sqrt{D^2 + E^2 - 4F}$\n\n# Doğru ile Çemberin Durumu\n\nMerkezin doğruya uzaklığı $d$ olsun:\n| Durum | Koşul | Ortak nokta |\n|---|---|---|\n| **Keser** | $d < r$ | 2 |\n| **Teğet** | $d = r$ | 1 |\n| **Ayrık** | $d > r$ | 0 |\n(Alternatif: denklemler ortak çözülür; elde edilen ikinci derece denklemin $\\Delta$'sına bakılır.)\n\n# Teğet Denklemi\n\n- Çember üzerindeki $T(x_1, y_1)$ noktasındaki teğet, **yarıçapa diktir**: $m_{teğet} = -\\dfrac{1}{m_{MT}}$\n- Merkezi orijinde olan çember için: $x_1 x + y_1 y = r^2$\n\n# İki Çemberin Durumu ($d$: merkezler arası uzaklık)\n\n- $d > r_1 + r_2$: ayrık · $d = r_1 + r_2$: dıştan teğet · $\\lvert r_1 - r_2\\rvert < d < r_1 + r_2$: iki noktada keser · $d = \\lvert r_1 - r_2\\rvert$: içten teğet",
     "ornekler": [
      {
       "soru": "$x^2 + y^2 = 25$ çemberine $(3, 4)$ noktasında çizilen teğetin denklemini bulunuz.",
       "cozum": "$x_1x + y_1y = r^2 \\Rightarrow 3x + 4y = 25$."
      },
      {
       "soru": "Merkezi $(2, -1)$ olan ve $3x - 4y + 5 = 0$ doğrusuna teğet olan çemberin yarıçapı kaçtır?",
       "cozum": "$r = d = \\frac{\\lvert 6 + 4 + 5\\rvert}{5} = 3$."
      }
     ],
     "ozet": [
      "$d < r$ keser, $d = r$ teğet, $d > r$ ayrık.",
      "Teğet, değme noktasındaki yarıçapa diktir.",
      "Orijin merkezli çemberde teğet: $x_1x + y_1y = r^2$."
     ]
    }
   }
  ]
 }
];

/* KAMPUSAI ENRICHMENT 1.64 — generated by tools/apply-enrichment.mjs */
(function(){ const additions=[
  {
    "key": "12/matematik",
    "unit": "u1",
    "unitName": "10. Tema: Manners",
    "lesson": {
      "id": "ek164-013",
      "code": "EK.12.013",
      "title": {
        "tr": "Logaritmik eşitsizlikte taban yönü",
        "en": "Base direction in log inequalities"
      },
      "provenance": {
        "authorship": "original-kampusai-supplement",
        "officialOutcome": false,
        "programmeReference": "https://mufredat.meb.gov.tr/ProgramDetay.aspx?PID=343",
        "programmeEdition": "legacy-reference",
        "review": "editorial-schema-math-checked-not-independent-teacher-validation"
      },
      "content": {
        "anlatim": "## Logaritmik eşitsizlikte taban yönü\n\nLogaritmanın tabanı a>0, a≠1, içi pozitif olmalıdır. a>1 ise fonksiyon artan, 0<a<1 ise azalandır. Azalan fonksiyon eşitsizliğe uygulanınca yön döner. İşlemden çıkan aralığı tanım koşuluyla kesiştir; yalnız eşitsizliği çözmek yeterli değildir. Kesirli tabanda bir test noktasıyla son aralığı doğrula.\n\n### Dikkat noktaları\n\n- Önce tanım koşulu.\n- Kesirli tabanda yön döner.\n- Sonucu tanım kümesiyle kesiştir.\n\n> Bu, resmî yeni kazanım kodu değil, KampüsAI tarafından yazılmış ek öğrenme hedefidir.\n\n[Konu kapsamı için MEB programı](https://mufredat.meb.gov.tr/ProgramDetay.aspx?PID=343)",
        "ornekler": [
          {
            "soru": "log₁/₂(x−1)>−1 çözümü?",
            "cozum": "x>1 ve x−1<2; dolayısıyla 1<x<3."
          }
        ],
        "ozet": [
          "Önce tanım koşulu.",
          "Kesirli tabanda yön döner.",
          "Sonucu tanım kümesiyle kesiştir."
        ]
      }
    }
  },
  {
    "key": "12/matematik",
    "unit": "u2",
    "unitName": "10. Tema: Manners",
    "lesson": {
      "id": "ek164-014",
      "code": "EK.12.014",
      "title": {
        "tr": "Geometrik seride yakınsaklık ve kalan",
        "en": "Geometric convergence and remainders"
      },
      "provenance": {
        "authorship": "original-kampusai-supplement",
        "officialOutcome": false,
        "programmeReference": "https://mufredat.meb.gov.tr/ProgramDetay.aspx?PID=343",
        "programmeEdition": "legacy-reference",
        "review": "editorial-schema-math-checked-not-independent-teacher-validation"
      },
      "content": {
        "anlatim": "## Geometrik seride yakınsaklık ve kalan\n\nSonlu toplamda terim sayısı ve son indeks farklı olabilir; ilk terimi açık yaz. Sonsuz geometrik toplam yalnız |r|<1 için a₁/(1−r) olur. Terimin sıfıra gitmesi her serinin yakınsadığını kanıtlamaz. n terimden sonraki kalan a₁rⁿ/(1−r) ile bulunur. r=1 için sonlu toplam n·a₁ olur; sıfır paydalı formüle yerine koyma.\n\n### Dikkat noktaları\n\n- Sonsuz toplam: |r|<1.\n- r=1 ayrı durum.\n- Kalanla hata bulunur.\n\n> Bu, resmî yeni kazanım kodu değil, KampüsAI tarafından yazılmış ek öğrenme hedefidir.\n\n[Konu kapsamı için MEB programı](https://mufredat.meb.gov.tr/ProgramDetay.aspx?PID=343)",
        "ornekler": [
          {
            "soru": "1+1/2+1/4+… toplamı ve ilk üç terimin hatası?",
            "cozum": "Toplam 2; ilk üç terim 1,75; kalan 0,25."
          }
        ],
        "ozet": [
          "Sonsuz toplam: |r|<1.",
          "r=1 ayrı durum.",
          "Kalanla hata bulunur."
        ]
      }
    }
  },
  {
    "key": "12/matematik",
    "unit": "u5",
    "unitName": "10. Tema: Manners",
    "lesson": {
      "id": "ek164-015",
      "code": "EK.12.015",
      "title": {
        "tr": "Parçalı fonksiyonda süreklilik",
        "en": "Continuity of piecewise functions"
      },
      "provenance": {
        "authorship": "original-kampusai-supplement",
        "officialOutcome": false,
        "programmeReference": "https://mufredat.meb.gov.tr/ProgramDetay.aspx?PID=343",
        "programmeEdition": "legacy-reference",
        "review": "editorial-schema-math-checked-not-independent-teacher-validation"
      },
      "content": {
        "anlatim": "## Parçalı fonksiyonda süreklilik\n\nİki taraflı limit için soldan ve sağdan limit aynı olmalıdır. Nokta değeri limitten bağımsız tanımlanabilir. Süreklilik için noktanın tanımlı olması ve limitin nokta değerine eşitliği de gerekir. x=a’nın hangi parçaya dahil edildiğine dikkat et. Çarpan sadeleştirme çevredeki limit hesabını kolaylaştırabilir ama başlangıçtaki tanım boşluğunu kendiliğinden doldurmaz.\n\n### Dikkat noktaları\n\n- İki yan limit eşit.\n- Nokta değeri limite eşit.\n- Tanım boşluğunu kontrol et.\n\n> Bu, resmî yeni kazanım kodu değil, KampüsAI tarafından yazılmış ek öğrenme hedefidir.\n\n[Konu kapsamı için MEB programı](https://mufredat.meb.gov.tr/ProgramDetay.aspx?PID=343)",
        "ornekler": [
          {
            "soru": "x<2 için x+1, x≥2 için k ise x=2’de süreklilik?",
            "cozum": "Sol limit 3, sağ limit ve değer k; k=3 olmalıdır."
          }
        ],
        "ozet": [
          "İki yan limit eşit.",
          "Nokta değeri limite eşit.",
          "Tanım boşluğunu kontrol et."
        ]
      }
    }
  },
  {
    "key": "12/matematik",
    "unit": "u5",
    "unitName": "10. Tema: Manners",
    "lesson": {
      "id": "ek164-016",
      "code": "EK.12.016",
      "title": {
        "tr": "Türevi teğet eğimiyle yorumlama",
        "en": "Interpret derivatives as tangent slopes"
      },
      "provenance": {
        "authorship": "original-kampusai-supplement",
        "officialOutcome": false,
        "programmeReference": "https://mufredat.meb.gov.tr/ProgramDetay.aspx?PID=343",
        "programmeEdition": "legacy-reference",
        "review": "editorial-schema-math-checked-not-independent-teacher-validation"
      },
      "content": {
        "anlatim": "## Türevi teğet eğimiyle yorumlama\n\nSekantın eğimi ortalama değişim oranıdır. Noktalar yaklaşırken bu oran sonlu bir değere gidiyorsa türev teğetin eğimini verir. Birimi çıktı birimi/girdi birimidir. Tek noktadaki işaret bütün aralık davranışını kanıtlamaz. Köşede sağ ve sol eğimler farklıysa türev yoktur; fonksiyon yine sürekli olabilir. Süreklilik, türevlenebilirlik için tek başına yeterli değildir.\n\n### Dikkat noktaları\n\n- Sekant ortalama, türev anlık değişim.\n- Türevlenebilirlik sürekliliği gerektirir.\n- Eğim birimini yaz.\n\n> Bu, resmî yeni kazanım kodu değil, KampüsAI tarafından yazılmış ek öğrenme hedefidir.\n\n[Konu kapsamı için MEB programı](https://mufredat.meb.gov.tr/ProgramDetay.aspx?PID=343)",
        "ornekler": [
          {
            "soru": "f(x)=x² için x=3’te teğet?",
            "cozum": "Eğim f′(3)=6; y−9=6(x−3)."
          }
        ],
        "ozet": [
          "Sekant ortalama, türev anlık değişim.",
          "Türevlenebilirlik sürekliliği gerektirir.",
          "Eğim birimini yaz."
        ]
      }
    }
  },
  {
    "key": "12/matematik",
    "unit": "u5",
    "unitName": "10. Tema: Manners",
    "lesson": {
      "id": "ek164-017",
      "code": "EK.12.017",
      "title": {
        "tr": "Kapalı aralıkta mutlak ekstremum",
        "en": "Absolute extrema on closed intervals"
      },
      "provenance": {
        "authorship": "original-kampusai-supplement",
        "officialOutcome": false,
        "programmeReference": "https://mufredat.meb.gov.tr/ProgramDetay.aspx?PID=343",
        "programmeEdition": "legacy-reference",
        "review": "editorial-schema-math-checked-not-independent-teacher-validation"
      },
      "content": {
        "anlatim": "## Kapalı aralıkta mutlak ekstremum\n\nSürekli fonksiyon kapalı sınırlı aralıkta en büyük ve en küçük değerini alır. İçte türevin sıfır veya tanımsız olduğu adaylarla iki uç noktayı değerlendir. Yalnız f′=0 çözmek yeterli değildir. İkinci türev testi sıfır verdiğinde sonuçsuz olabilir. Optimizasyonda fiziksel aralığı, birimleri ve uzunlukların pozitifliğini kontrol et; yalnız cebirsel kök bulmak çözümü tamamlamaz.\n\n### Dikkat noktaları\n\n- Uç noktaları unutma.\n- Türevsiz iç nokta da aday.\n- Yerel ve mutlak ekstremum farklı.\n\n> Bu, resmî yeni kazanım kodu değil, KampüsAI tarafından yazılmış ek öğrenme hedefidir.\n\n[Konu kapsamı için MEB programı](https://mufredat.meb.gov.tr/ProgramDetay.aspx?PID=343)",
        "ornekler": [
          {
            "soru": "f(x)=x²−4x için [0,3] mutlak ekstremum?",
            "cozum": "f(0)=0, f(2)=−4, f(3)=−3. Minimum −4, maksimum 0."
          }
        ],
        "ozet": [
          "Uç noktaları unutma.",
          "Türevsiz iç nokta da aday.",
          "Yerel ve mutlak ekstremum farklı."
        ]
      }
    }
  },
  {
    "key": "12/matematik",
    "unit": "u6",
    "unitName": "10. Tema: Manners",
    "lesson": {
      "id": "ek164-018",
      "code": "EK.12.018",
      "title": {
        "tr": "İşaretli integral ile geometrik alan",
        "en": "Signed integral and area"
      },
      "provenance": {
        "authorship": "original-kampusai-supplement",
        "officialOutcome": false,
        "programmeReference": "https://mufredat.meb.gov.tr/ProgramDetay.aspx?PID=343",
        "programmeEdition": "legacy-reference",
        "review": "editorial-schema-math-checked-not-independent-teacher-validation"
      },
      "content": {
        "anlatim": "## İşaretli integral ile geometrik alan\n\nBelirli integral eksen üstünü pozitif, altını negatif katkıyla toplar. Geometrik alan negatif olamaz. Köklerde aralığı parçala ve parça integrallerinin mutlak değerlerini topla. İki eğri arasında üst fonksiyon değişebileceğinden kesişimleri kontrol et. Alan birimi eksen birimlerinin çarpımıdır. Sayısal yaklaşımda adım genişliğini ve verilen hatanın tahmin mi kesin sınır mı olduğunu belirt.\n\n### Dikkat noktaları\n\n- İntegral işaretlidir.\n- Geometrik alan negatif olamaz.\n- Kök ve kesişimlerde parçala.\n\n> Bu, resmî yeni kazanım kodu değil, KampüsAI tarafından yazılmış ek öğrenme hedefidir.\n\n[Konu kapsamı için MEB programı](https://mufredat.meb.gov.tr/ProgramDetay.aspx?PID=343)",
        "ornekler": [
          {
            "soru": "f(x)=x için [−1,1] integrali ve geometrik alan?",
            "cozum": "İntegral 0; iki yarım üçgenin toplam alanı 1."
          }
        ],
        "ozet": [
          "İntegral işaretlidir.",
          "Geometrik alan negatif olamaz.",
          "Kök ve kesişimlerde parçala."
        ]
      }
    }
  },
  {
    "key": "12/matematik",
    "unit": "u7",
    "unitName": "10. Tema: Manners",
    "lesson": {
      "id": "ek164-019",
      "code": "EK.12.019",
      "title": {
        "tr": "Merkez–doğru uzaklığıyla teğetlik",
        "en": "Tangency via centre-to-line distance"
      },
      "provenance": {
        "authorship": "original-kampusai-supplement",
        "officialOutcome": false,
        "programmeReference": "https://mufredat.meb.gov.tr/ProgramDetay.aspx?PID=343",
        "programmeEdition": "legacy-reference",
        "review": "editorial-schema-math-checked-not-independent-teacher-validation"
      },
      "content": {
        "anlatim": "## Merkez–doğru uzaklığıyla teğetlik\n\nÇember merkezini kareye tamamlayarak bul ve yarıçap karesinin pozitifliğini denetle. Merkezin doğruya uzaklığı yarıçaptan küçükse iki kesişim, eşitse teğetlik, büyükse kesişmeme vardır. Uzaklıkta mutlak değer ve karekök paydası gereklidir. Teğet noktasına çizilen yarıçap teğete diktir. Çift kök geometrik olarak tek temas noktasıdır.\n\n### Dikkat noktaları\n\n- Uzaklığı yarıçapla karşılaştır.\n- Teğet yarıçapa diktir.\n- Çift kök tek temas noktasıdır.\n\n> Bu, resmî yeni kazanım kodu değil, KampüsAI tarafından yazılmış ek öğrenme hedefidir.\n\n[Konu kapsamı için MEB programı](https://mufredat.meb.gov.tr/ProgramDetay.aspx?PID=343)",
        "ornekler": [
          {
            "soru": "Merkezi (0,0), yarıçapı 5 çember ile 3x+4y=25 doğrusu?",
            "cozum": "Uzaklık 25/√(9+16)=5; doğru teğettir."
          }
        ],
        "ozet": [
          "Uzaklığı yarıçapla karşılaştır.",
          "Teğet yarıçapa diktir.",
          "Çift kök tek temas noktasıdır."
        ]
      }
    }
  }
]; additions.forEach(({key,unit,unitName,lesson})=>{const units=App.data.content[key];let u=units.find(x=>x.id===unit);if(!u){u={id:unit,name:{tr:unitName,en:unitName},outcomes:[]};const at=units.findIndex(x=>/^u/.test(x.id)||(/^t/.test(x.id)&&Number(x.id.slice(1))>Number(unit.slice(1))));if(at<0)units.push(u);else units.splice(at,0,u);}u.outcomes.push(lesson);}); })();

/* KAMPUSAI TEXTBOOK ADDITIONS — tools/apply-textbooks.mjs */
(function () {
  const additions = [
  {
    "key": "12/matematik",
    "unit": "meb-temel",
    "unitName": {
      "tr": "Temel Matematik · Sayılar, veri ve geometri",
      "en": "Basic mathematics · Numbers, data and geometry"
    },
    "lesson": {
      "id": "k1",
      "code": "",
      "title": {
        "tr": "Üslü ve köklü ifadelerde koşullar",
        "en": "Conditions for powers and roots"
      },
      "provenance": {
        "authorship": "original-summary-user-supplied-textbook",
        "officialOutcome": false,
        "textbookId": "12-04",
        "pages": "15–50"
      },
      "content": {
        "anlatim": "# Üslü ve köklü ifadelerde koşullar\n\nÜslü ifadelerin kuralları aynı taban veya uygun üs koşulları gözetilerek uygulanır. Çift dereceli köklerde kök içinin işareti önemlidir. Denklemde yapılan işlemler çözüm adayları doğurabilir ve bu adaylar başlangıç ifadesinde sınanır.\n\n## Üzerinde düşün\n\nBir köklü denklemde iki tarafın karesini aldıktan sonra bulunan sonuçları asıl denklemde tekrar kontrol et.\n\n## Kaynaktan çalış\n\nKitabındaki şekil, grafik veya örneği bu anlatımla birlikte incele. Gözlenen bilgiyle kendi çıkarımını ayır ve gerekçeni metindeki bilgilerle destekle.\n\n> MEB · Temel Matematik 12. Sınıf Ders Kitabı · PDF sayfaları 15–50.",
        "ornekler": [
          {
            "soru": "Bu bölümdeki kavramlar birbiriyle nasıl ilişkilidir?",
            "cozum": "Üslü ifadelerin kuralları aynı taban veya uygun üs koşulları gözetilerek uygulanır. Çift dereceli köklerde kök içinin işareti önemlidir. Denklemde yapılan işlemler çözüm adayları doğurabilir ve bu adaylar başlangıç ifadesinde sınanır."
          }
        ],
        "ozet": [
          "Üslü ifadelerin kuralları aynı taban veya uygun üs koşulları gözetilerek uygulanır.",
          "Bir köklü denklemde iki tarafın karesini aldıktan sonra bulunan sonuçları asıl denklemde tekrar kontrol et."
        ]
      }
    }
  },
  {
    "key": "12/matematik",
    "unit": "meb-temel",
    "unitName": {
      "tr": "Temel Matematik · Sayılar, veri ve geometri",
      "en": "Basic mathematics · Numbers, data and geometry"
    },
    "lesson": {
      "id": "k2",
      "code": "",
      "title": {
        "tr": "Yüzdelerde başlangıç değerini belirlemek",
        "en": "Finding the initial value in percentage problems"
      },
      "provenance": {
        "authorship": "original-summary-user-supplied-textbook",
        "officialOutcome": false,
        "textbookId": "12-04",
        "pages": "51–79"
      },
      "content": {
        "anlatim": "# Yüzdelerde başlangıç değerini belirlemek\n\nYüzde değişimi bir başlangıç değerine göre hesaplanır. Artış ve indirim art arda uygulanırsa ikinci işlemin tabanı değişir. Tüketici problemlerinde verilen fiyat ve oranların neyi temsil ettiği belirlenir.\n\n## Üzerinde düşün\n\nBir ürüne aynı oranda önce zam sonra indirim uygulanınca ilk fiyata dönülüp dönülmediğini hesapla.\n\n## Kaynaktan çalış\n\nKitabındaki şekil, grafik veya örneği bu anlatımla birlikte incele. Gözlenen bilgiyle kendi çıkarımını ayır ve gerekçeni metindeki bilgilerle destekle.\n\n> MEB · Temel Matematik 12. Sınıf Ders Kitabı · PDF sayfaları 51–79.",
        "ornekler": [
          {
            "soru": "Bu bölümdeki kavramlar birbiriyle nasıl ilişkilidir?",
            "cozum": "Yüzde değişimi bir başlangıç değerine göre hesaplanır. Artış ve indirim art arda uygulanırsa ikinci işlemin tabanı değişir. Tüketici problemlerinde verilen fiyat ve oranların neyi temsil ettiği belirlenir."
          }
        ],
        "ozet": [
          "Yüzde değişimi bir başlangıç değerine göre hesaplanır.",
          "Bir ürüne aynı oranda önce zam sonra indirim uygulanınca ilk fiyata dönülüp dönülmediğini hesapla."
        ]
      }
    }
  },
  {
    "key": "12/matematik",
    "unit": "meb-temel",
    "unitName": {
      "tr": "Temel Matematik · Sayılar, veri ve geometri",
      "en": "Basic mathematics · Numbers, data and geometry"
    },
    "lesson": {
      "id": "k3",
      "code": "",
      "title": {
        "tr": "Veri toplama ve grafik seçimi",
        "en": "Collecting data and choosing a graph"
      },
      "provenance": {
        "authorship": "original-summary-user-supplied-textbook",
        "officialOutcome": false,
        "textbookId": "12-04",
        "pages": "87–102"
      },
      "content": {
        "anlatim": "# Veri toplama ve grafik seçimi\n\nVeri belirli bir soruya cevap aramak için toplanır. Tablo ve grafikler dağılımı farklı biçimlerde gösterir. Eksen, birim ve ölçek belirtilmediğinde grafik yanlış yorumlanabilir.\n\n## Üzerinde düşün\n\nBir grafikte görülen yükselişin gerçek miktar farkını yansıtıp yansıtmadığını eksen ölçeğiyle kontrol et.\n\n## Kaynaktan çalış\n\nKitabındaki şekil, grafik veya örneği bu anlatımla birlikte incele. Gözlenen bilgiyle kendi çıkarımını ayır ve gerekçeni metindeki bilgilerle destekle.\n\n> MEB · Temel Matematik 12. Sınıf Ders Kitabı · PDF sayfaları 87–102.",
        "ornekler": [
          {
            "soru": "Bu bölümdeki kavramlar birbiriyle nasıl ilişkilidir?",
            "cozum": "Veri belirli bir soruya cevap aramak için toplanır. Tablo ve grafikler dağılımı farklı biçimlerde gösterir. Eksen, birim ve ölçek belirtilmediğinde grafik yanlış yorumlanabilir."
          }
        ],
        "ozet": [
          "Veri belirli bir soruya cevap aramak için toplanır.",
          "Bir grafikte görülen yükselişin gerçek miktar farkını yansıtıp yansıtmadığını eksen ölçeğiyle kontrol et."
        ]
      }
    }
  },
  {
    "key": "12/matematik",
    "unit": "meb-temel",
    "unitName": {
      "tr": "Temel Matematik · Sayılar, veri ve geometri",
      "en": "Basic mathematics · Numbers, data and geometry"
    },
    "lesson": {
      "id": "k4",
      "code": "",
      "title": {
        "tr": "Ölçü, alan, hacim ve ölçek",
        "en": "Measurement, area, volume and scale"
      },
      "provenance": {
        "authorship": "original-summary-user-supplied-textbook",
        "officialOutcome": false,
        "textbookId": "12-04",
        "pages": "108–119"
      },
      "content": {
        "anlatim": "# Ölçü, alan, hacim ve ölçek\n\nUzunluk, alan ve hacim farklı birimlerle ifade edilir. Bir çizim belirli oranda büyütüldüğünde uzunluk, alan ve hacim aynı çarpanla değişmez.\n\n## Üzerinde düşün\n\nBenzer bir şeklin bütün uzunlukları iki katına çıkarsa alanının kaç katına çıktığını bir kare üzerinden göster.\n\n## Kaynaktan çalış\n\nKitabındaki şekil, grafik veya örneği bu anlatımla birlikte incele. Gözlenen bilgiyle kendi çıkarımını ayır ve gerekçeni metindeki bilgilerle destekle.\n\n> MEB · Temel Matematik 12. Sınıf Ders Kitabı · PDF sayfaları 108–119.",
        "ornekler": [
          {
            "soru": "Bu bölümdeki kavramlar birbiriyle nasıl ilişkilidir?",
            "cozum": "Uzunluk, alan ve hacim farklı birimlerle ifade edilir. Bir çizim belirli oranda büyütüldüğünde uzunluk, alan ve hacim aynı çarpanla değişmez."
          }
        ],
        "ozet": [
          "Uzunluk, alan ve hacim farklı birimlerle ifade edilir.",
          "Benzer bir şeklin bütün uzunlukları iki katına çıkarsa alanının kaç katına çıktığını bir kare üzerinden göster."
        ]
      }
    }
  },
  {
    "key": "12/matematik",
    "unit": "meb-temel",
    "unitName": {
      "tr": "Temel Matematik · Sayılar, veri ve geometri",
      "en": "Basic mathematics · Numbers, data and geometry"
    },
    "lesson": {
      "id": "k5",
      "code": "",
      "title": {
        "tr": "Silindir ve kürenin ölçüleri",
        "en": "Measures of the cylinder and the sphere"
      },
      "provenance": {
        "authorship": "original-summary-user-supplied-textbook",
        "officialOutcome": false,
        "textbookId": "12-04",
        "pages": "123–140"
      },
      "content": {
        "anlatim": "# Silindir ve kürenin ölçüleri\n\nSilindirin açınımında yan yüz bir dikdörtgen olur ve genişlik çemberin çevresine bağlıdır. Hacim hesabında taban alanı ile yükseklik kullanılır. Kürenin alanı yarıçapın karesi, hacmi küpüyle ilişkilidir.\n\n## Üzerinde düşün\n\nBir silindirin yarıçapı aynı kalıp yüksekliği iki katına çıktığında hacmin nasıl değiştiğini açıkla.\n\n## Kaynaktan çalış\n\nKitabındaki şekil, grafik veya örneği bu anlatımla birlikte incele. Gözlenen bilgiyle kendi çıkarımını ayır ve gerekçeni metindeki bilgilerle destekle.\n\n> MEB · Temel Matematik 12. Sınıf Ders Kitabı · PDF sayfaları 123–140.",
        "ornekler": [
          {
            "soru": "Bu bölümdeki kavramlar birbiriyle nasıl ilişkilidir?",
            "cozum": "Silindirin açınımında yan yüz bir dikdörtgen olur ve genişlik çemberin çevresine bağlıdır. Hacim hesabında taban alanı ile yükseklik kullanılır. Kürenin alanı yarıçapın karesi, hacmi küpüyle ilişkilidir."
          }
        ],
        "ozet": [
          "Silindirin açınımında yan yüz bir dikdörtgen olur ve genişlik çemberin çevresine bağlıdır.",
          "Bir silindirin yarıçapı aynı kalıp yüksekliği iki katına çıktığında hacmin nasıl değiştiğini açıkla."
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
(function(){var A=[{"c":"12/matematik","u":"u1","o":"k1","m":"## Tabanın Büyüklüğü Ne Değiştirir?\nÜstel büyümede eşit sürede eşit **oranda**, doğrusal büyümede eşit **miktarda** artış olur. Yarı ömür de üsteldir: $N=N_0\\left(\\frac12\\right)^{t/T}$. $y=0$ yatay asimptottur; $a^x$ hiçbir zaman 0 ya da negatif olmaz.","s":["$a>1$ ise artan, $0<a<1$ ise azalan; ikisi de $(0,1)$ noktasından geçer."],"g":[{"h":"Tabanın Büyüklüğü Ne Değiştirir?","s":"grafik | y = 2ˣ artan, y = (1/2)ˣ azalan | y=2^x ; y=0.5^x ; x: -3..3 ; y: 0..8 ; nokta (0,1) ortak nokta"},{"h":"Tabanın Büyüklüğü Ne Değiştirir?","s":"cubuk | Yıllık %50 faizle 1000 TL (örnek) | başlangıç=1000 ; 1. yıl=1500 ; 2. yıl=2250 ; 3. yıl=3375"}]},{"c":"12/matematik","u":"u1","o":"k2","m":"## Logaritma, Üssün Kendisidir\nBüyüklük, desibel ve pH logaritmik ölçektir: pH 1 birim değişince $[H^+]$ 10 kat değişir.","s":["Logaritmanın içi pozitif, tabanı pozitif ve 1'den farklı olmalıdır."],"g":[{"h":"Logaritma, Üssün Kendisidir","s":"grafik | y = 2ˣ ile y = log₂x, y = x'e göre simetriktir | y=2^x ; y=ln(x)/ln(2) @ 0.05..6 ; kesik y=x ; x: -3..6 ; y: -4..6 ; nokta (3,1.585) ; nokta (1,0) ; nokta (0,1) ; gizle"},{"h":"Logaritma, Üssün Kendisidir","s":"karsi | Yaygın hatalar | Yanlış / Doğru ; Toplam: $\\log(a+b)=\\log a+\\log b$ / $\\log(ab)=\\log a+\\log b$ ; Bölüm: $\\frac{\\log a}{\\log b}=\\log\\frac ab$ / $\\frac{\\log a}{\\log b}=\\log_b a$ ; Kuvvet: $(\\log a)^2=2\\log a$ / $\\log a^2=2\\log a$ (a > 0)"}]},{"c":"12/matematik","u":"u1","o":"k3","m":"## Çözmeden Önce Tanım Kümesi\n$\\log_2x+\\log_2(x-2)=3\\Rightarrow x(x-2)=8\\Rightarrow x=4$ ya da $x=-2$. $x>2$ koşulu nedeniyle yalnız **4**.\n$t=2^x$ dönüşümünde $t>0$ olmalıdır; negatif $t$ kökleri çözüm vermez.","s":["$t=a^x$ dönüşümünde yalnız pozitif $t$ geçerlidir."],"g":[{"h":"Çözmeden Önce Tanım Kümesi","s":"akis | Logaritmik denklem | Koşulları yaz: içler > 0 > Tek logaritmada topla > Üslüye çevir > Çöz > Koşula uymayanı at"},{"h":"Çözmeden Önce Tanım Kümesi","s":"akis | Değişken değiştirme | 4ˣ − 5·2ˣ + 4 = 0 > t = 2ˣ > t² − 5t + 4 = 0 > t = 1 veya 4 > x = 0 veya 2"}]},{"c":"12/matematik","u":"u1","o":"ek164-013","m":"## Yön Neden Değişir?\n$\\log_{1/2}x>-2$: azalan fonksiyonda büyük çıktı küçük girdiden gelir → $x<4$; koşulla **$0<x<4$**.","q":[{"soru":"$\\log_3(x-1)\\le2$ eşitsizliğini çöz.","cozum":"Taban 1'den büyük, yön korunur: $x-1\\le9$, koşul $x-1>0$. Çözüm $1<x\\le10$."}],"s":["$0<a<1$ ise logaritma kalkarken eşitsizlik yön değiştirir."],"g":[{"h":"Yön Neden Değişir?","s":"grafik | Taban 1'den küçükse logaritma azalır | y=ln(x)/ln(0.5) @ 0.05..8 ; kesik y=-2 ; x: 0..8 ; y: -4..4 ; nokta (4,-2) ; nokta (1,0) ; gizle"}]},{"c":"12/matematik","u":"u2","o":"k1","m":"## İki Dizi, İki Büyüme\nDizinin tanım kümesi pozitif tam sayılardır; bu yüzden grafiği çizgi değil **ayrık noktalardır**.","s":["Aritmetikte fark, geometrikte oran sabittir."],"g":[{"h":"İki Dizi, İki Büyüme","s":"grafik | Aritmetik (3, 5, 7…) ve geometrik (1, 2, 4…) ilk beş terim | sacilim (1,3) (2,5) (3,7) (4,9) (5,11) ; sacilim (1,1) (2,2) (3,4) (4,8) (5,16) ; x: 0..6 ; y: 0..18 ; eksen n , terim ; gizle"},{"h":"İki Dizi, İki Büyüme","s":"karsi | Karşılaştırma | Aritmetik / Geometrik ; Genel terim: $a_1+(n-1)d$ / $a_1r^{n-1}$ ; Orta terim: $\\frac{a+c}{2}$ / $b^2=ac$ ; Terim farkı: $a_n-a_k=(n-k)d$ / $\\frac{a_n}{a_k}=r^{n-k}$"}]},{"c":"12/matematik","u":"u2","o":"k2","m":"## Toplamı Parçala\n$\\sum_{k=1}^{20}(3k-1)=3\\cdot\\frac{20\\cdot21}2-20=610$. Sabit çarpan dışarı çıkar, sabit terim terim sayısıyla çarpılır.","s":["$\\sum_{k=1}^{n}c=nc$."],"g":[{"h":"Toplamı Parçala","s":"karsi | Hazır toplamlar | Formül ; $1+2+\\dots+n$: $\\frac{n(n+1)}2$ ; $1^2+\\dots+n^2$: $\\frac{n(n+1)(2n+1)}6$ ; $1+3+\\dots+(2n-1)$: $n^2$ ; Geometrik: $a_1\\frac{1-r^n}{1-r}$"},{"h":"Toplamı Parçala","s":"cizim | 1 + 3 + 5 + 7 = 4²: tek sayılar kare oluşturur | dolu 0,0 1,0 1,1 0,1 ; cokgen 0,0 2,0 2,2 0,2 ; cokgen 0,0 3,0 3,3 0,3 ; cokgen 0,0 4,0 4,4 0,4 ; yazi 0.5,0.5 1 ; yazi 1.5,1.5 3 ; yazi 2.5,2.5 5 ; yazi 3.5,3.5 7"}]},{"c":"12/matematik","u":"u2","o":"ek164-014","m":"## Kalan Parça Hep Yarıya İner","q":[{"soru":"$3-\\frac32+\\frac34-\\dots$ sonsuz toplamını bul.","cozum":"$r=-\\frac12$, $|r|<1$ olduğundan yakınsar: $\\frac{3}{1+\\frac12}=2$."}],"s":["$|r|<1$ ise $S=\\frac{a_1}{1-r}$; değilse toplam yoktur."],"g":[{"h":"Kalan Parça Hep Yarıya İner","s":"cizim | 1/2 + 1/4 + 1/8 + … = 1 | dolu 0,0 4,0 4,4 0,4 ; cokgen 0,0 8,0 8,4 0,4 ; cokgen 4,2 8,2 8,4 4,4 ; cokgen 4,0 6,0 6,2 4,2 ; yazi 2,2 1/2 ; yazi 6,3 1/4 ; yazi 5,1 1/8 ; yazi 7,1 kalan"}]},{"c":"12/matematik","u":"u3","o":"k1","m":"## Formülü Hatırlamanın Yolu\n$\\sin75°=\\sin(45°+30°)=\\frac{\\sqrt6+\\sqrt2}4$; $\\cos15°$ de aynıdır, çünkü tümler açılardır. $\\cos2a$'nın üç biçiminden, ifadeyi **tek fonksiyona** indiren seçilir.","s":["$\\cos2a=1-2\\sin^2a=2\\cos^2a-1$."],"g":[{"h":"Formülü Hatırlamanın Yolu","s":"karsi | Toplam–fark | Formül ; $\\sin(a\\pm b)$: $\\sin a\\cos b\\pm\\cos a\\sin b$ (işaret aynı) ; $\\cos(a\\pm b)$: $\\cos a\\cos b\\mp\\sin a\\sin b$ (işaret ters) ; $\\tan(a+b)$: $\\frac{\\tan a+\\tan b}{1-\\tan a\\tan b}$"},{"h":"Formülü Hatırlamanın Yolu","s":"akis | İki kat açı buradan çıkar | b = a yaz > sin 2a = 2 sin a cos a > cos 2a = cos²a − sin²a > sin²a = 1 − cos²a yaz > cos 2a = 1 − 2 sin²a"}]},{"c":"12/matematik","u":"u3","o":"k2","m":"## Çözümü Çemberde Gör\n**Kök kaybetme:** $\\sin2x=\\sin x$ denkleminde $\\sin x$ ile bölme; $\\sin x(2\\cos x-1)=0$ yaz ve iki çarpanı ayrı çöz.","s":["Trigonometrik denklemde değişkenli çarpanla bölünmez."],"g":[{"h":"Çözümü Çemberde Gör","s":"cizim | sin x = 1/2: iki açı, 30° ve 150° | cember 0,0 3 ; cizgi -3.6,0 3.6,0 ; cizgi 0,-3.4 0,3.4 ; kesik -3.4,1.5 3.4,1.5 ; cizgi 0,0 2.6,1.5 ; cizgi 0,0 -2.6,1.5 ; nokta 2.6,1.5 30° ; nokta -2.6,1.5 150° ; yazi 4.1,1.5 y = 1/2"},{"h":"Çözümü Çemberde Gör","s":"karsi | Genel çözüm | $k\\in\\mathbb Z$ ; $\\sin x=\\sin a$: $x=a+2k\\pi$ veya $x=\\pi-a+2k\\pi$ ; $\\cos x=\\cos a$: $x=\\pm a+2k\\pi$ ; $\\tan x=\\tan a$: $x=a+k\\pi$"}]},{"c":"12/matematik","u":"u3","o":"k3","m":"## Periyot ve Genliği Oku\n$y=a\\sin(bx+c)+d$: genlik $|a|$, periyot $\\frac{2\\pi}{|b|}$, görüntü $[d-|a|,\\,d+|a|]$. Tersin olması için fonksiyon birebir yapılır: $\\arcsin$ görüntüsü $[-\\frac\\pi2,\\frac\\pi2]$, $\\arccos$ görüntüsü $[0,\\pi]$. Bu yüzden $\\arcsin(\\sin\\frac{5\\pi}6)=\\frac\\pi6$.","s":["$\\tan(bx)$'in periyodu $\\frac{\\pi}{|b|}$'dir."],"g":[{"h":"Periyot ve Genliği Oku","s":"grafik | y = sin x ve y = 2 sin 2x | y=sin(x) ; y=2sin(2x) ; x: 0..6.3 ; y: -2.5..2.5"},{"h":"Periyot ve Genliği Oku","s":"grafik | y = arcsin x yerine: sin x'in kısıtlanmış parçası [−π/2, π/2] | y=sin(x) @ -1.571..1.571 ; kesik y=sin(x) ; x: -4..4 ; y: -1.5..1.5 ; nokta (1.571,1) ; nokta (-1.571,-1) ; gizle"}]},{"c":"12/matematik","u":"u4","o":"k1","m":"## Noktayı Taşı, Kuralı Gör\nÖteleme, yansıma ve dönme **uzunluğu korur**; ölçekleme uzunluğu $|k|$, alanı $k^2$ katına çıkarır. Dönüşümlerde sıra önemlidir.","s":["90° (pozitif yönde) dönme: $(x,y)\\to(-y,x)$."],"g":[{"h":"Noktayı Taşı, Kuralı Gör","s":"cizim | A(3, 1)'in dönüşümleri | cizgi -4,0 4,0 ; cizgi 0,-3 0,4 ; kesik -2.4,-2.4 3.6,3.6 ; nokta 3,1 A ; nokta 3,-1 Ox ; nokta -3,1 Oy ; nokta 1,3 y=x ; nokta -1,3 90° ; nokta -3,-1 O"},{"h":"Noktayı Taşı, Kuralı Gör","s":"karsi | (x, y) nereye gider? | Görüntü ; $x$ ekseninde yansıma: $(x,-y)$ ; $y$ ekseninde yansıma: $(-x,y)$ ; $y=x$'e göre: $(y,x)$ ; Orijine göre: $(-x,-y)$ ; 90° dönme: $(-y,x)$ ; $k$ katı ölçekleme: $(kx,ky)$"}]},{"c":"12/matematik","u":"u5","o":"k1","m":"## Limit Var, Değer Başka\nLimit, noktanın **çevresine** bakar; fonksiyonun o noktada ne olduğuyla ilgilenmez. $\\frac50$ belirsizlik değildir: sonuç sonsuza gider ya da limit yoktur.","s":["Limit için sol ve sağ limit eşit olmalıdır."],"g":[{"h":"Limit Var, Değer Başka","s":"grafik | (x² − 1)/(x − 1): x = 1'de delik, limit 2 | y=x+1 ; x: -1..4 ; y: 0..5 ; delik (1,2) tanımsız, limit 2 ; gizle"},{"h":"Limit Var, Değer Başka","s":"karsi | Süreklilik testi (x = a) | Sorulan ; 1: $f(a)$ tanımlı mı? ; 2: sol limit = sağ limit mi? ; 3: limit = $f(a)$ mı?"},{"h":"Limit Var, Değer Başka","s":"akis | 0/0 belirsizliği | Yerine koy: 0/0 > Çarpanlara ayır ya da eşlenik > Sadeleştir > Yeniden yerine koy"}]},{"c":"12/matematik","u":"u5","o":"k2","m":"## Kirişten Teğete\n$h\\to0$ olurken $(1,1)$ ile $(1+h,(1+h)^2)$ arasındaki eğim $2+h\\to2$. $(x^2+1)^5$'te en çok unutulan, içinin türevidir: $5(x^2+1)^4\\cdot2x$.","s":["Zincir kuralında içteki fonksiyonun türevi çarpılır."],"g":[{"h":"Kirişten Teğete","s":"grafik | f(x) = x²: kiriş eğimi 3, teğet eğimi 2 | y=x^2 ; kesik y=3x-2 ; kesik y=2x-1 ; x: -1..3 ; y: -2..8 ; nokta (1,1) ; nokta (2,4) ; gizle"},{"h":"Kirişten Teğete","s":"karsi | Kurallar | Türev ; $x^n$: $nx^{n-1}$ ; $u\\cdot v$: $u'v+uv'$ ; $\\frac uv$: $\\frac{u'v-uv'}{v^2}$ ; $f(g(x))$: $f'(g(x))\\cdot g'(x)$ ; $\\sin x$: $\\cos x$ ; $\\ln x$: $\\frac1x$"}]},{"c":"12/matematik","u":"u5","o":"k3","m":"## Kutudan En Büyük Hacim\n$V'=(12-2x)(12-6x)=0\\Rightarrow x=2$ ($x=6$ kutu vermez). $f'$ artıdan eksiye geçerse yerel maksimum, eksiden artıya geçerse yerel minimum; işaret değişmezse ekstremum **yoktur** ($x^3$, $x=0$).","s":["$f'(a)=0$ olması tek başına ekstremum için yetmez."],"g":[{"h":"Kutudan En Büyük Hacim","s":"cizim | 12 × 12 levhanın köşelerinden x × x kareler kesilir | cokgen 0,0 6,0 6,6 0,6 ; dolu 0,0 1,0 1,1 0,1 ; dolu 5,0 6,0 6,1 5,1 ; dolu 0,5 1,5 1,6 0,6 ; dolu 5,5 6,5 6,6 5,6 ; kesik 1,0 1,6 ; kesik 5,0 5,6 ; kesik 0,1 6,1 ; kesik 0,5 6,5 ; yazi 0.5,-0.45 x ; yazi 3,-0.45 12 − 2x"},{"h":"Kutudan En Büyük Hacim","s":"grafik | V(x) = x(12 − 2x)² | y=x(12-2x)^2 ; x: 0..6 ; y: 0..140 ; nokta (2,128) en büyük ; eksen x , hacim ; gizle"}]},{"c":"12/matematik","u":"u5","o":"k4","m":"## Türevin İşareti Grafiği Çizer","s":["Yatay asimptot sonsuzdaki limitten, düşey asimptot paydanın kökünden gelir."],"g":[{"h":"Türevin İşareti Grafiği Çizer","s":"grafik | f(x) = x³ − 3x | y=x^3-3x ; x: -2.5..2.5 ; y: -5..5 ; nokta (-1,2) yerel maks. ; nokta (1,-2) yerel min. ; nokta (0,0) büküm"},{"h":"Türevin İşareti Grafiği Çizer","s":"karsi | f(x) = x³ − 3x | Aralık / Yorum ; $f'>0$: $x<-1$, $x>1$ / artan ; $f'<0$: $-1<x<1$ / azalan ; $f''<0$: $x<0$ / konkav (iç bükey) ; $f''>0$: $x>0$ / konveks"},{"h":"Türevin İşareti Grafiği Çizer","s":"grafik | y = (2x + 1)/(x − 1): asimptotlar x = 1 ve y = 2 | y=(2x+1)/(x-1) @ -6..0.9 ; y=(2x+1)/(x-1) @ 1.1..8 ; kesik y=2 ; dikey 1 ; x: -6..8 ; y: -6..10 ; gizle"}]},{"c":"12/matematik","u":"u5","o":"ek164-015","m":"## Parçaları Birleştir\nBu fonksiyon $x=2$'de süreklidir ama **türevlenemez**: soldan eğim 1, sağdan −1.","q":[{"soru":"$f(x)=\\begin{cases}x^2+a,&x<1\\\\3x,&x\\ge1\\end{cases}$ fonksiyonunun $x=1$'de sürekli olması için $a$ kaçtır?","cozum":"$1+a=3\\Rightarrow a=2$."}],"s":["Türevli olan fonksiyon süreklidir; tersi doğru değildir."],"g":[{"h":"Parçaları Birleştir","s":"grafik | f(x) = x + 1 (x < 2), f(x) = 5 − x (x ≥ 2): kopmadan birleşir | y=x+1 @ -1..2 ; y=5-x @ 2..5 ; x: -1..5 ; y: 0..5 ; nokta (2,3) sürekli ; gizle"}]},{"c":"12/matematik","u":"u5","o":"ek164-016","m":"## Hareketlinin Anlık Hızı\nKonumun türevi **anlık hız**, hızın türevi ivmedir. Teğet denklemi: $y-f(a)=f'(a)(x-a)$.","q":[{"soru":"$f(x)=x^3$ eğrisinin $x=1$ noktasındaki teğetinin denklemini yaz.","cozum":"$f'(1)=3$, nokta $(1,1)$: $y-1=3(x-1)$, yani $y=3x-2$."}],"s":["Teğetin eğimi, o noktadaki türevdir."],"g":[{"h":"Hareketlinin Anlık Hızı","s":"grafik | s(t) = t² + 1 ve t = 2'deki teğet | y=x^2+1 ; kesik y=4x-3 ; x: 0..4 ; y: 0..14 ; nokta (2,5) eğim 4 ; eksen t (s) , s (m) ; gizle"}]},{"c":"12/matematik","u":"u5","o":"ek164-017","m":"## Uçları Unutma","q":[{"soru":"$f(x)=x^2-4x$ fonksiyonunun $[0,5]$ aralığındaki mutlak maksimum ve minimumu nedir?","cozum":"$f'(x)=0\\Rightarrow x=2$, $f(2)=-4$; $f(0)=0$, $f(5)=5$. Maksimum **5**, minimum **−4**."}],"s":["Mutlak ekstremum kritik noktada ya da uçta olur."],"g":[{"h":"Uçları Unutma","s":"grafik | f(x) = x³ − 3x, [−1, 3] aralığında | y=x^3-3x @ -1..3 ; x: -2..3.5 ; y: -4..20 ; nokta (3,18) mutlak maks. ; nokta (1,-2) mutlak min. ; nokta (-1,2) ; gizle"},{"h":"Uçları Unutma","s":"akis | Yöntem | Türevi sıfır yapan noktalar > Aralıkta olanları seç > Uç noktaları ekle > Değerleri karşılaştır"}]},{"c":"12/matematik","u":"u6","o":"k1","m":"## Türevi Tersine Çevirmek\nSonucu denetlemenin en güvenli yolu **türevini almaktır**; integrali aldığın ifade çıkmalıdır.","s":["Belirsiz integralde $C$ unutulmaz."],"g":[{"h":"Türevi Tersine Çevirmek","s":"grafik | 2x'in ters türevleri: x² + C ailesi | y=x^2 ; y=x^2+2 ; y=x^2-2 ; x: -3..3 ; y: -3..9"},{"h":"Türevi Tersine Çevirmek","s":"karsi | Temel integraller | Sonuç ; $\\int x^n\\,dx$ (n ≠ −1): $\\frac{x^{n+1}}{n+1}+C$ ; $\\int\\frac1x\\,dx$: $\\ln|x|+C$ ; $\\int e^x\\,dx$: $e^x+C$ ; $\\int\\cos x\\,dx$: $\\sin x+C$ ; $\\int\\sin x\\,dx$: $-\\cos x+C$"},{"h":"Türevi Tersine Çevirmek","s":"akis | Değişken değiştirme | ∫ 2x(x² + 1)⁴ dx > u = x² + 1 > du = 2x dx > ∫ u⁴ du > (x² + 1)⁵ / 5 + C"}]},{"c":"12/matematik","u":"u6","o":"k2","m":"## İki Eğri Arasında Kalan Alan\n$\\int_0^1(x-x^2)\\,dx=\\frac12-\\frac13=\\frac16$. Kural: **üstteki − alttaki**; kesişim noktaları sınırdır.\n$V=\\pi\\int_0^4(\\sqrt x)^2dx=8\\pi$.","s":["Dönel hacim: $V=\\pi\\int_a^b[f(x)]^2\\,dx$."],"g":[{"h":"İki Eğri Arasında Kalan Alan","s":"grafik | y = x ile y = x² arasındaki bölge (0 ≤ x ≤ 1) | y=x ; y=x^2 ; x: -0.2..1.4 ; y: 0..1.6 ; nokta (1,1) ; nokta (0,0)"},{"h":"İki Eğri Arasında Kalan Alan","s":"cizim | y = √x, x ekseni çevresinde dönerse: her kesit bir disk | cizgi 0,0 0.5,0.7 1,1 2,1.41 3,1.73 4,2 ; cizgi 0,0 0.5,-0.7 1,-1 2,-1.41 3,-1.73 4,-2 ; cizgi 4,2 4,-2 ; kesik -0.5,0 5,0 ; kalin 2,-1.41 2,1.41 ; yazi 2.5,0.4 r = √x"}]},{"c":"12/matematik","u":"u6","o":"k3","m":"## Dikdörtgenlerle Yaklaşmak\nAlt toplam $0+1+4+9=14$, üst toplam $1+4+9+16=30$; gerçek değer $\\frac{4^3}3\\approx21{,}33$ arasındadır. **Özellik:** $\\int_a^bf+\\int_b^cf=\\int_a^cf$ ve $\\int_b^af=-\\int_a^bf$.","s":["Parça sayısı arttıkça alt ve üst toplam aynı değere yaklaşır."],"g":[{"h":"Dikdörtgenlerle Yaklaşmak","s":"cizim | y = x², [0, 4]: 4 dikdörtgenle alt toplam (yükseklikler 1/2 ölçekli) | dolu 1,0 2,0 2,0.5 1,0.5 ; dolu 2,0 3,0 3,2 2,2 ; dolu 3,0 4,0 4,4.5 3,4.5 ; cizgi 0,0 0.5,0.125 1,0.5 1.5,1.125 2,2 2.5,3.125 3,4.5 3.5,6.125 4,8 ; cizgi -0.3,0 4.6,0 ; yazi 1.5,-0.5 1 ; yazi 2.5,-0.5 4 ; yazi 3.5,-0.5 9"},{"h":"Dikdörtgenlerle Yaklaşmak","s":"cubuk | Dikdörtgen sayısı arttıkça toplam (gerçek değer 21,33) | alt, n = 4=14 ; alt, n = 100=21 ; üst, n = 100=21.7 ; üst, n = 4=30"}]},{"c":"12/matematik","u":"u6","o":"ek164-018","m":"## Eksi Alan Olmaz\nİntegral: $\\int_0^2(x^2-1)dx=\\frac23$. **Alan** ise parçalanır: $\\frac23+\\frac43=2$.","q":[{"soru":"$\\int_{-1}^{1}x^3\\,dx$ ile $y=x^3$ eğrisinin aynı aralıkta eksenle sınırladığı alan kaçtır?","cozum":"Tek fonksiyon olduğundan integral **0**; alan $2\\int_0^1x^3dx=\\frac12$."}],"s":["Alan için fonksiyonun işaret değiştirdiği yerde integral bölünür."],"g":[{"h":"Eksi Alan Olmaz","s":"grafik | y = x² − 1, [0, 2]: bir bölüm eksenin altında | y=x^2-1 ; alan 0..2 ; x: -0.5..2.5 ; y: -1.5..4 ; nokta (1,0) işaret değişir ; gizle"}]},{"c":"12/matematik","u":"u7","o":"k1","m":"## Genel Denklemden Merkezi Bul","s":["$x^2+y^2+Dx+Ey+F=0$ için merkez $\\left(-\\frac D2,-\\frac E2\\right)$."],"g":[{"h":"Genel Denklemden Merkezi Bul","s":"cizim | (x − 2)² + (y − 1)² = 9 | cizgi -2,0 6,0 ; cizgi 0,-3 0,5 ; cember 2,1 3 ; nokta 2,1 M(2, 1) ; cizgi 2,1 5,1 ; yazi 3.6,0.6 r = 3"},{"h":"Genel Denklemden Merkezi Bul","s":"akis | Tam kareye tamamlama | x² + y² − 4x − 2y − 4 = 0 > (x² − 4x + 4) + (y² − 2y + 1) = 4 + 4 + 1 > (x − 2)² + (y − 1)² = 9"},{"h":"Genel Denklemden Merkezi Bul","s":"karsi | İki çemberin durumu (d: merkez uzaklığı) | Koşul ; Dışta ayrık: $d>r_1+r_2$ ; Dıştan teğet: $d=r_1+r_2$ ; Kesişen: $|r_1-r_2|<d<r_1+r_2$ ; İçten teğet: $d=|r_1-r_2|$"}]},{"c":"12/matematik","u":"u7","o":"k2","m":"## Teğet, Yarıçapa Diktir\n$x^2+y^2=25$ çemberine $(3,4)$'te teğet: yarıçapın eğimi $\\frac43$, teğetin eğimi $-\\frac34$: $3x+4y=25$.","s":["$x^2+y^2=r^2$'ye $(x_0,y_0)$'daki teğet: $x_0x+y_0y=r^2$."],"g":[{"h":"Teğet, Yarıçapa Diktir","s":"cizim | Çembere P noktasında teğet | cember 0,0 2.5 ; cizgi 0,0 1.5,2 ; cizgi -0.9,3.8 3.9,0.2 ; dik 1.5,2 233 ; nokta 0,0 M ; nokta 1.5,2 P ; yazi 4.1,0.8 teğet"},{"h":"Teğet, Yarıçapa Diktir","s":"karsi | Doğru–çember | h = merkezin doğruya uzaklığı ; Kesmez: $h>r$ ; Teğet: $h=r$ ; İki noktada keser: $h<r$, kiriş $2\\sqrt{r^2-h^2}$"}]},{"c":"12/matematik","u":"u7","o":"ek164-019","m":"## Uzaklık Tek Başına Yeter","q":[{"soru":"$x^2+y^2=8$ çemberine teğet olan $x+y=k$ doğrularında $k$ kaçtır?","cozum":"$h=\\frac{|k|}{\\sqrt2}=2\\sqrt2\\Rightarrow|k|=4$; $k=4$ veya $k=-4$."}],"s":["$h=\\frac{|ax_0+by_0+c|}{\\sqrt{a^2+b^2}}$ ile $r$ karşılaştırılır."],"g":[{"h":"Uzaklık Tek Başına Yeter","s":"cizim | h < r: kesen, h = r: teğet, h > r: ayrık | cember 0,0 2 ; nokta 0,0 M ; cizgi -3,1 4,1 ; cizgi -3,2 4,2 ; cizgi -3,3 4,3 ; yazi 4.9,1 kesen ; yazi 4.9,2 teğet ; yazi 4.9,3 ayrık"}]},{"c":"12/matematik","u":"meb-temel","o":"k1","m":"## Koşulu Önce Yaz\nÇift dereceli kökte içerisi negatif olamaz; tek derecelide olabilir. $\\sqrt{x^2}=|x|$ olduğundan $x=-5$ için sonuç 5'tir, −5 değil. Üslüde $(-2)^4=16$ ama $-2^4=-16$: ayraç anlamı değiştirir.","q":[{"soru":"$\\sqrt{(1-\\sqrt2)^2}$ değerini bul.","cozum":"$1-\\sqrt2<0$ olduğundan $|1-\\sqrt2|=\\sqrt2-1$."}],"s":["$\\sqrt{x^2}=|x|$."],"g":[{"h":"Koşulu Önce Yaz","s":"karsi | Tanımlı mı? (gerçek sayılarda) | Koşul ; $\\sqrt{x-3}$: $x\\ge3$ ; $\\sqrt[3]{x-3}$: her $x$ ; $a^0$: $a\\ne0$ ; $a^{-n}$: $a\\ne0$"},{"h":"Koşulu Önce Yaz","s":"dogru | √(x − 3) + √(7 − x) tanım aralığı | 0..10 ; [3, 7] ikisi birden"}]},{"c":"12/matematik","u":"meb-temel","o":"k2","m":"## İndirim Üstüne İndirim\nYüzde her zaman **bir bütünün** yüzdesidir; ikinci indirimin bütünü yeni fiyattır. Yüzde puan farkı ile yüzde değişimi karıştırma: oran %20'den %25'e çıkarsa artış 5 puan, ama %25'tir.","q":[{"soru":"Bir ürün %50 zamlanıp %40 indirilirse son fiyat ilkine göre nasıl değişir?","cozum":"$1{,}5\\cdot0{,}6=0{,}9$: **%10 azalır**."}],"s":["Son değerden başlangıca dönerken çarpana bölünür."],"g":[{"h":"İndirim Üstüne İndirim","s":"akis | 1000 TL'lik ürün: %20, sonra %10 indirim | 1000 > × 0,80 = 800 > × 0,90 = 720 > Toplam indirim %28 (30 değil)"},{"h":"İndirim Üstüne İndirim","s":"karsi | Başlangıç değeri bulma | İşlem ; %25 zamla 500 olan: $500\\div1{,}25=400$ ; %20 indirimle 240 olan: $240\\div0{,}80=300$ ; %20 artıp %20 azalan: $1{,}20\\cdot0{,}80=0{,}96$ → %4 kayıp"}]},{"c":"12/matematik","u":"meb-temel","o":"k3","m":"## Grafiğe Bakmadan Önce Eksene Bak\nEkseni 970'ten başlatan grafik, %2'lik farkı üç kat gibi gösterir. Zamanla değişim için çizgi, pay için daire, karşılaştırma için sütun uygundur.","q":[{"soru":"Sınıfın boy ortalaması için yalnız ilk sıradakiler ölçülürse ne olur?","cozum":"Örneklem **yanlı** olur: öne genellikle kısa boylular oturduğundan ortalama düşük çıkar."}],"s":["Sütun grafiğinde dikey eksen sıfırdan başlamalıdır."],"g":[{"h":"Grafiğe Bakmadan Önce Eksene Bak","s":"cubuk | Eksen sıfırdan başlarsa fark küçük görünür (satış, adet) | A=980 ; B=1000"},{"h":"Grafiğe Bakmadan Önce Eksene Bak","s":"karsi | Veri ve örneklem | İyi / Kötü ; Örneklem: her sınıftan rastgele / yalnız basketbol takımı ; Soru: \"Haftada kaç gün spor yaparsın?\" / \"Spor yapmayı seversin, değil mi?\" ; Grafik: ekseni sıfırdan başlayan sütun / kesik eksen"}]},{"c":"12/matematik","u":"meb-temel","o":"k4","m":"## Ölçek Alanı ve Hacmi Farklı Büyütür\nHarita: 1/50 000 ölçekte 4 cm = 200 000 cm = 2 km. **Alanda** ölçeğin karesi kullanılır: 1 cm² = 0,25 km². Birim: 1 m² = 10 000 cm², 1 m³ = 1000 L.","q":[{"soru":"1/100 ölçekli planda 12 cm² olan odanın gerçek alanı kaç m²'dir?","cozum":"$12\\cdot100^2=120\\,000\\text{ cm}^2=$ **12 m²**."}],"s":["Uzunluk $k$ ise alan $k^2$, hacim $k^3$ kat büyür."],"g":[{"h":"Ölçek Alanı ve Hacmi Farklı Büyütür","s":"karsi | Kenarı 1 olan küp büyütülürse | Kenar 2 / Kenar 3 ; Uzunluk: 2 kat / 3 kat ; Yüzey alanı: 4 kat / 9 kat ; Hacim: 8 kat / 27 kat"},{"h":"Ölçek Alanı ve Hacmi Farklı Büyütür","s":"cizim | Kenar 2 katına çıkınca kareden 4 tane sığar | dolu 0,0 1.5,0 1.5,1.5 0,1.5 ; cokgen 3,0 6,0 6,3 3,3 ; kesik 4.5,0 4.5,3 ; kesik 3,1.5 6,1.5 ; yazi 0.75,-0.5 1 ; yazi 4.5,-0.5 2"}]},{"c":"12/matematik","u":"meb-temel","o":"k5","m":"## Arşimet'in Oranı\n$h=2r$ silindirinde $\\frac{V_{küre}}{V_{silindir}}=\\frac{\\frac43\\pi r^3}{2\\pi r^3}=\\frac23$. Silindirin yan yüzü açıldığında kenarları $2\\pi r$ ve $h$ olan dikdörtgen olur.","q":[{"soru":"Yarıçapı 3 cm olan kürenin hacmi ile aynı yarıçaplı, 4 cm yükseklikteki silindirin hacmini karşılaştır.","cozum":"Küre $\\frac43\\pi\\cdot27=36\\pi$; silindir $\\pi\\cdot9\\cdot4=36\\pi$. **Eşittir.**"}],"s":["Kürenin hacmi, onu saran silindirin $\\frac23$'üdür."],"g":[{"h":"Arşimet'in Oranı","s":"cizim | Silindire tam sığan küre: hacimler 3 : 2 | cokgen -2,-2 2,-2 2,2 -2,2 ; disk 0,0 2 ; cizgi 0,0 2,0 ; nokta 0,0 ; yazi 1,0.35 r ; yazi 2.6,0 2r"},{"h":"Arşimet'in Oranı","s":"karsi | Formüller | Hacim / Yüzey alanı ; Silindir: $\\pi r^2h$ / $2\\pi r^2+2\\pi rh$ ; Küre: $\\frac43\\pi r^3$ / $4\\pi r^2$ ; Koni: $\\frac13\\pi r^2h$ / $\\pi r^2+\\pi rl$"}]}],b=0;A.forEach(function(a){var units=App.data.content[a.c],u=units.find(function(x){return x.id===a.u;});if(!u){u={id:a.u,name:a.n,outcomes:[]};if(a.b)units.splice(b++,0,u);else units.push(u);}if(!a.o)return;var o=u.outcomes.find(function(x){return x.id===a.o;});if(!o){o={id:a.o,code:a.k,title:a.t,content:{anlatim:"",ornekler:[],ozet:[]}};if(!a.k)delete o.code;u.outcomes.push(o);}var c=o.content;if(a.m)c.anlatim=(c.anlatim?c.anlatim.replace(/\s+$/,"")+"\n\n":"")+a.m;c.ornekler=(c.ornekler||[]).concat(a.q||[]);c.ozet=(c.ozet||[]).concat(a.s||[]);if(a.g)c.gorseller=a.g;});})();
