@@ 12/matematik/u1/k1
## Tabanın Büyüklüğü Ne Değiştirir?
%% grafik | y = 2ˣ artan, y = (1/2)ˣ azalan | y=2^x ; y=0.5^x ; x: -3..3 ; y: 0..8 ; nokta (0,1) ortak nokta
%% cubuk | Yıllık %50 faizle 1000 TL (örnek) | başlangıç=1000 ; 1. yıl=1500 ; 2. yıl=2250 ; 3. yıl=3375
Üstel büyümede eşit sürede eşit **oranda**, doğrusal büyümede eşit **miktarda** artış olur. Yarı ömür de üsteldir: $N=N_0\left(\frac12\right)^{t/T}$. $y=0$ yatay asimptottur; $a^x$ hiçbir zaman 0 ya da negatif olmaz.
** $a>1$ ise artan, $0<a<1$ ise azalan; ikisi de $(0,1)$ noktasından geçer.
@@ 12/matematik/u1/k2
## Logaritma, Üssün Kendisidir
%% grafik | y = 2ˣ ile y = log₂x, y = x'e göre simetriktir | y=2^x ; y=ln(x)/ln(2) @ 0.05..6 ; kesik y=x ; x: -3..6 ; y: -4..6 ; nokta (3,1.585) ; nokta (1,0) ; nokta (0,1) ; gizle
%% karsi | Yaygın hatalar | Yanlış / Doğru ; Toplam: $\log(a+b)=\log a+\log b$ / $\log(ab)=\log a+\log b$ ; Bölüm: $\frac{\log a}{\log b}=\log\frac ab$ / $\frac{\log a}{\log b}=\log_b a$ ; Kuvvet: $(\log a)^2=2\log a$ / $\log a^2=2\log a$ (a > 0)
Büyüklük, desibel ve pH logaritmik ölçektir: pH 1 birim değişince $[H^+]$ 10 kat değişir.
** Logaritmanın içi pozitif, tabanı pozitif ve 1'den farklı olmalıdır.
@@ 12/matematik/u1/k3
## Çözmeden Önce Tanım Kümesi
%% akis | Logaritmik denklem | Koşulları yaz: içler > 0 > Tek logaritmada topla > Üslüye çevir > Çöz > Koşula uymayanı at
$\log_2x+\log_2(x-2)=3\Rightarrow x(x-2)=8\Rightarrow x=4$ ya da $x=-2$. $x>2$ koşulu nedeniyle yalnız **4**.
%% akis | Değişken değiştirme | 4ˣ − 5·2ˣ + 4 = 0 > t = 2ˣ > t² − 5t + 4 = 0 > t = 1 veya 4 > x = 0 veya 2
$t=2^x$ dönüşümünde $t>0$ olmalıdır; negatif $t$ kökleri çözüm vermez.
** $t=a^x$ dönüşümünde yalnız pozitif $t$ geçerlidir.
@@ 12/matematik/u1/ek164-013
## Yön Neden Değişir?
%% grafik | Taban 1'den küçükse logaritma azalır | y=ln(x)/ln(0.5) @ 0.05..8 ; kesik y=-2 ; x: 0..8 ; y: -4..4 ; nokta (4,-2) ; nokta (1,0) ; gizle
$\log_{1/2}x>-2$: azalan fonksiyonda büyük çıktı küçük girdiden gelir → $x<4$; koşulla **$0<x<4$**.
?? $\log_3(x-1)\le2$ eşitsizliğini çöz.
!! Taban 1'den büyük, yön korunur: $x-1\le9$, koşul $x-1>0$. Çözüm $1<x\le10$.
** $0<a<1$ ise logaritma kalkarken eşitsizlik yön değiştirir.
@@ 12/matematik/u2/k1
## İki Dizi, İki Büyüme
%% grafik | Aritmetik (3, 5, 7…) ve geometrik (1, 2, 4…) ilk beş terim | sacilim (1,3) (2,5) (3,7) (4,9) (5,11) ; sacilim (1,1) (2,2) (3,4) (4,8) (5,16) ; x: 0..6 ; y: 0..18 ; eksen n , terim ; gizle
%% karsi | Karşılaştırma | Aritmetik / Geometrik ; Genel terim: $a_1+(n-1)d$ / $a_1r^{n-1}$ ; Orta terim: $\frac{a+c}{2}$ / $b^2=ac$ ; Terim farkı: $a_n-a_k=(n-k)d$ / $\frac{a_n}{a_k}=r^{n-k}$
Dizinin tanım kümesi pozitif tam sayılardır; bu yüzden grafiği çizgi değil **ayrık noktalardır**.
** Aritmetikte fark, geometrikte oran sabittir.
@@ 12/matematik/u2/k2
## Toplamı Parçala
%% karsi | Hazır toplamlar | Formül ; $1+2+\dots+n$: $\frac{n(n+1)}2$ ; $1^2+\dots+n^2$: $\frac{n(n+1)(2n+1)}6$ ; $1+3+\dots+(2n-1)$: $n^2$ ; Geometrik: $a_1\frac{1-r^n}{1-r}$
%% cizim | 1 + 3 + 5 + 7 = 4²: tek sayılar kare oluşturur | dolu 0,0 1,0 1,1 0,1 ; cokgen 0,0 2,0 2,2 0,2 ; cokgen 0,0 3,0 3,3 0,3 ; cokgen 0,0 4,0 4,4 0,4 ; yazi 0.5,0.5 1 ; yazi 1.5,1.5 3 ; yazi 2.5,2.5 5 ; yazi 3.5,3.5 7
$\sum_{k=1}^{20}(3k-1)=3\cdot\frac{20\cdot21}2-20=610$. Sabit çarpan dışarı çıkar, sabit terim terim sayısıyla çarpılır.
** $\sum_{k=1}^{n}c=nc$.
@@ 12/matematik/u2/ek164-014
## Kalan Parça Hep Yarıya İner
%% cizim | 1/2 + 1/4 + 1/8 + … = 1 | dolu 0,0 4,0 4,4 0,4 ; cokgen 0,0 8,0 8,4 0,4 ; cokgen 4,2 8,2 8,4 4,4 ; cokgen 4,0 6,0 6,2 4,2 ; yazi 2,2 1/2 ; yazi 6,3 1/4 ; yazi 5,1 1/8 ; yazi 7,1 kalan
?? $3-\frac32+\frac34-\dots$ sonsuz toplamını bul.
!! $r=-\frac12$, $|r|<1$ olduğundan yakınsar: $\frac{3}{1+\frac12}=2$.
** $|r|<1$ ise $S=\frac{a_1}{1-r}$; değilse toplam yoktur.
@@ 12/matematik/u3/k1
## Formülü Hatırlamanın Yolu
%% karsi | Toplam–fark | Formül ; $\sin(a\pm b)$: $\sin a\cos b\pm\cos a\sin b$ (işaret aynı) ; $\cos(a\pm b)$: $\cos a\cos b\mp\sin a\sin b$ (işaret ters) ; $\tan(a+b)$: $\frac{\tan a+\tan b}{1-\tan a\tan b}$
%% akis | İki kat açı buradan çıkar | b = a yaz > sin 2a = 2 sin a cos a > cos 2a = cos²a − sin²a > sin²a = 1 − cos²a yaz > cos 2a = 1 − 2 sin²a
$\sin75°=\sin(45°+30°)=\frac{\sqrt6+\sqrt2}4$; $\cos15°$ de aynıdır, çünkü tümler açılardır. $\cos2a$'nın üç biçiminden, ifadeyi **tek fonksiyona** indiren seçilir.
** $\cos2a=1-2\sin^2a=2\cos^2a-1$.
@@ 12/matematik/u3/k2
## Çözümü Çemberde Gör
%% cizim | sin x = 1/2: iki açı, 30° ve 150° | cember 0,0 3 ; cizgi -3.6,0 3.6,0 ; cizgi 0,-3.4 0,3.4 ; kesik -3.4,1.5 3.4,1.5 ; cizgi 0,0 2.6,1.5 ; cizgi 0,0 -2.6,1.5 ; nokta 2.6,1.5 30° ; nokta -2.6,1.5 150° ; yazi 4.1,1.5 y = 1/2
%% karsi | Genel çözüm | $k\in\mathbb Z$ ; $\sin x=\sin a$: $x=a+2k\pi$ veya $x=\pi-a+2k\pi$ ; $\cos x=\cos a$: $x=\pm a+2k\pi$ ; $\tan x=\tan a$: $x=a+k\pi$
**Kök kaybetme:** $\sin2x=\sin x$ denkleminde $\sin x$ ile bölme; $\sin x(2\cos x-1)=0$ yaz ve iki çarpanı ayrı çöz.
** Trigonometrik denklemde değişkenli çarpanla bölünmez.
@@ 12/matematik/u3/k3
## Periyot ve Genliği Oku
%% grafik | y = sin x ve y = 2 sin 2x | y=sin(x) ; y=2sin(2x) ; x: 0..6.3 ; y: -2.5..2.5
%% grafik | y = arcsin x yerine: sin x'in kısıtlanmış parçası [−π/2, π/2] | y=sin(x) @ -1.571..1.571 ; kesik y=sin(x) ; x: -4..4 ; y: -1.5..1.5 ; nokta (1.571,1) ; nokta (-1.571,-1) ; gizle
$y=a\sin(bx+c)+d$: genlik $|a|$, periyot $\frac{2\pi}{|b|}$, görüntü $[d-|a|,\,d+|a|]$. Tersin olması için fonksiyon birebir yapılır: $\arcsin$ görüntüsü $[-\frac\pi2,\frac\pi2]$, $\arccos$ görüntüsü $[0,\pi]$. Bu yüzden $\arcsin(\sin\frac{5\pi}6)=\frac\pi6$.
** $\tan(bx)$'in periyodu $\frac{\pi}{|b|}$'dir.
@@ 12/matematik/u4/k1
## Noktayı Taşı, Kuralı Gör
%% cizim | A(3, 1)'in dönüşümleri | cizgi -4,0 4,0 ; cizgi 0,-3 0,4 ; kesik -2.4,-2.4 3.6,3.6 ; nokta 3,1 A ; nokta 3,-1 Ox ; nokta -3,1 Oy ; nokta 1,3 y=x ; nokta -1,3 90° ; nokta -3,-1 O
%% karsi | (x, y) nereye gider? | Görüntü ; $x$ ekseninde yansıma: $(x,-y)$ ; $y$ ekseninde yansıma: $(-x,y)$ ; $y=x$'e göre: $(y,x)$ ; Orijine göre: $(-x,-y)$ ; 90° dönme: $(-y,x)$ ; $k$ katı ölçekleme: $(kx,ky)$
Öteleme, yansıma ve dönme **uzunluğu korur**; ölçekleme uzunluğu $|k|$, alanı $k^2$ katına çıkarır. Dönüşümlerde sıra önemlidir.
** 90° (pozitif yönde) dönme: $(x,y)\to(-y,x)$.
@@ 12/matematik/u5/k1
## Limit Var, Değer Başka
%% grafik | (x² − 1)/(x − 1): x = 1'de delik, limit 2 | y=x+1 ; x: -1..4 ; y: 0..5 ; delik (1,2) tanımsız, limit 2 ; gizle
%% karsi | Süreklilik testi (x = a) | Sorulan ; 1: $f(a)$ tanımlı mı? ; 2: sol limit = sağ limit mi? ; 3: limit = $f(a)$ mı?
%% akis | 0/0 belirsizliği | Yerine koy: 0/0 > Çarpanlara ayır ya da eşlenik > Sadeleştir > Yeniden yerine koy
Limit, noktanın **çevresine** bakar; fonksiyonun o noktada ne olduğuyla ilgilenmez. $\frac50$ belirsizlik değildir: sonuç sonsuza gider ya da limit yoktur.
** Limit için sol ve sağ limit eşit olmalıdır.
@@ 12/matematik/u5/k2
## Kirişten Teğete
%% grafik | f(x) = x²: kiriş eğimi 3, teğet eğimi 2 | y=x^2 ; kesik y=3x-2 ; kesik y=2x-1 ; x: -1..3 ; y: -2..8 ; nokta (1,1) ; nokta (2,4) ; gizle
%% karsi | Kurallar | Türev ; $x^n$: $nx^{n-1}$ ; $u\cdot v$: $u'v+uv'$ ; $\frac uv$: $\frac{u'v-uv'}{v^2}$ ; $f(g(x))$: $f'(g(x))\cdot g'(x)$ ; $\sin x$: $\cos x$ ; $\ln x$: $\frac1x$
$h\to0$ olurken $(1,1)$ ile $(1+h,(1+h)^2)$ arasındaki eğim $2+h\to2$. $(x^2+1)^5$'te en çok unutulan, içinin türevidir: $5(x^2+1)^4\cdot2x$.
** Zincir kuralında içteki fonksiyonun türevi çarpılır.
@@ 12/matematik/u5/k3
## Kutudan En Büyük Hacim
%% cizim | 12 × 12 levhanın köşelerinden x × x kareler kesilir | cokgen 0,0 6,0 6,6 0,6 ; dolu 0,0 1,0 1,1 0,1 ; dolu 5,0 6,0 6,1 5,1 ; dolu 0,5 1,5 1,6 0,6 ; dolu 5,5 6,5 6,6 5,6 ; kesik 1,0 1,6 ; kesik 5,0 5,6 ; kesik 0,1 6,1 ; kesik 0,5 6,5 ; yazi 0.5,-0.45 x ; yazi 3,-0.45 12 − 2x
%% grafik | V(x) = x(12 − 2x)² | y=x(12-2x)^2 ; x: 0..6 ; y: 0..140 ; nokta (2,128) en büyük ; eksen x , hacim ; gizle
$V'=(12-2x)(12-6x)=0\Rightarrow x=2$ ($x=6$ kutu vermez). $f'$ artıdan eksiye geçerse yerel maksimum, eksiden artıya geçerse yerel minimum; işaret değişmezse ekstremum **yoktur** ($x^3$, $x=0$).
** $f'(a)=0$ olması tek başına ekstremum için yetmez.
@@ 12/matematik/u5/k4
## Türevin İşareti Grafiği Çizer
%% grafik | f(x) = x³ − 3x | y=x^3-3x ; x: -2.5..2.5 ; y: -5..5 ; nokta (-1,2) yerel maks. ; nokta (1,-2) yerel min. ; nokta (0,0) büküm
%% karsi | f(x) = x³ − 3x | Aralık / Yorum ; $f'>0$: $x<-1$, $x>1$ / artan ; $f'<0$: $-1<x<1$ / azalan ; $f''<0$: $x<0$ / konkav (iç bükey) ; $f''>0$: $x>0$ / konveks
%% grafik | y = (2x + 1)/(x − 1): asimptotlar x = 1 ve y = 2 | y=(2x+1)/(x-1) @ -6..0.9 ; y=(2x+1)/(x-1) @ 1.1..8 ; kesik y=2 ; dikey 1 ; x: -6..8 ; y: -6..10 ; gizle
** Yatay asimptot sonsuzdaki limitten, düşey asimptot paydanın kökünden gelir.
@@ 12/matematik/u5/ek164-015
## Parçaları Birleştir
%% grafik | f(x) = x + 1 (x < 2), f(x) = 5 − x (x ≥ 2): kopmadan birleşir | y=x+1 @ -1..2 ; y=5-x @ 2..5 ; x: -1..5 ; y: 0..5 ; nokta (2,3) sürekli ; gizle
Bu fonksiyon $x=2$'de süreklidir ama **türevlenemez**: soldan eğim 1, sağdan −1.
?? $f(x)=\begin{cases}x^2+a,&x<1\\3x,&x\ge1\end{cases}$ fonksiyonunun $x=1$'de sürekli olması için $a$ kaçtır?
!! $1+a=3\Rightarrow a=2$.
** Türevli olan fonksiyon süreklidir; tersi doğru değildir.
@@ 12/matematik/u5/ek164-016
## Hareketlinin Anlık Hızı
%% grafik | s(t) = t² + 1 ve t = 2'deki teğet | y=x^2+1 ; kesik y=4x-3 ; x: 0..4 ; y: 0..14 ; nokta (2,5) eğim 4 ; eksen t (s) , s (m) ; gizle
Konumun türevi **anlık hız**, hızın türevi ivmedir. Teğet denklemi: $y-f(a)=f'(a)(x-a)$.
?? $f(x)=x^3$ eğrisinin $x=1$ noktasındaki teğetinin denklemini yaz.
!! $f'(1)=3$, nokta $(1,1)$: $y-1=3(x-1)$, yani $y=3x-2$.
** Teğetin eğimi, o noktadaki türevdir.
@@ 12/matematik/u5/ek164-017
## Uçları Unutma
%% grafik | f(x) = x³ − 3x, [−1, 3] aralığında | y=x^3-3x @ -1..3 ; x: -2..3.5 ; y: -4..20 ; nokta (3,18) mutlak maks. ; nokta (1,-2) mutlak min. ; nokta (-1,2) ; gizle
%% akis | Yöntem | Türevi sıfır yapan noktalar > Aralıkta olanları seç > Uç noktaları ekle > Değerleri karşılaştır
?? $f(x)=x^2-4x$ fonksiyonunun $[0,5]$ aralığındaki mutlak maksimum ve minimumu nedir?
!! $f'(x)=0\Rightarrow x=2$, $f(2)=-4$; $f(0)=0$, $f(5)=5$. Maksimum **5**, minimum **−4**.
** Mutlak ekstremum kritik noktada ya da uçta olur.
@@ 12/matematik/u6/k1
## Türevi Tersine Çevirmek
%% grafik | 2x'in ters türevleri: x² + C ailesi | y=x^2 ; y=x^2+2 ; y=x^2-2 ; x: -3..3 ; y: -3..9
%% karsi | Temel integraller | Sonuç ; $\int x^n\,dx$ (n ≠ −1): $\frac{x^{n+1}}{n+1}+C$ ; $\int\frac1x\,dx$: $\ln|x|+C$ ; $\int e^x\,dx$: $e^x+C$ ; $\int\cos x\,dx$: $\sin x+C$ ; $\int\sin x\,dx$: $-\cos x+C$
%% akis | Değişken değiştirme | ∫ 2x(x² + 1)⁴ dx > u = x² + 1 > du = 2x dx > ∫ u⁴ du > (x² + 1)⁵ / 5 + C
Sonucu denetlemenin en güvenli yolu **türevini almaktır**; integrali aldığın ifade çıkmalıdır.
** Belirsiz integralde $C$ unutulmaz.
@@ 12/matematik/u6/k2
## İki Eğri Arasında Kalan Alan
%% grafik | y = x ile y = x² arasındaki bölge (0 ≤ x ≤ 1) | y=x ; y=x^2 ; x: -0.2..1.4 ; y: 0..1.6 ; nokta (1,1) ; nokta (0,0)
$\int_0^1(x-x^2)\,dx=\frac12-\frac13=\frac16$. Kural: **üstteki − alttaki**; kesişim noktaları sınırdır.
%% cizim | y = √x, x ekseni çevresinde dönerse: her kesit bir disk | cizgi 0,0 0.5,0.7 1,1 2,1.41 3,1.73 4,2 ; cizgi 0,0 0.5,-0.7 1,-1 2,-1.41 3,-1.73 4,-2 ; cizgi 4,2 4,-2 ; kesik -0.5,0 5,0 ; kalin 2,-1.41 2,1.41 ; yazi 2.5,0.4 r = √x
$V=\pi\int_0^4(\sqrt x)^2dx=8\pi$.
** Dönel hacim: $V=\pi\int_a^b[f(x)]^2\,dx$.
@@ 12/matematik/u6/k3
## Dikdörtgenlerle Yaklaşmak
%% cizim | y = x², [0, 4]: 4 dikdörtgenle alt toplam (yükseklikler 1/2 ölçekli) | dolu 1,0 2,0 2,0.5 1,0.5 ; dolu 2,0 3,0 3,2 2,2 ; dolu 3,0 4,0 4,4.5 3,4.5 ; cizgi 0,0 0.5,0.125 1,0.5 1.5,1.125 2,2 2.5,3.125 3,4.5 3.5,6.125 4,8 ; cizgi -0.3,0 4.6,0 ; yazi 1.5,-0.5 1 ; yazi 2.5,-0.5 4 ; yazi 3.5,-0.5 9
%% cubuk | Dikdörtgen sayısı arttıkça toplam (gerçek değer 21,33) | alt, n = 4=14 ; alt, n = 100=21 ; üst, n = 100=21.7 ; üst, n = 4=30
Alt toplam $0+1+4+9=14$, üst toplam $1+4+9+16=30$; gerçek değer $\frac{4^3}3\approx21{,}33$ arasındadır. **Özellik:** $\int_a^bf+\int_b^cf=\int_a^cf$ ve $\int_b^af=-\int_a^bf$.
** Parça sayısı arttıkça alt ve üst toplam aynı değere yaklaşır.
@@ 12/matematik/u6/ek164-018
## Eksi Alan Olmaz
%% grafik | y = x² − 1, [0, 2]: bir bölüm eksenin altında | y=x^2-1 ; alan 0..2 ; x: -0.5..2.5 ; y: -1.5..4 ; nokta (1,0) işaret değişir ; gizle
İntegral: $\int_0^2(x^2-1)dx=\frac23$. **Alan** ise parçalanır: $\frac23+\frac43=2$.
?? $\int_{-1}^{1}x^3\,dx$ ile $y=x^3$ eğrisinin aynı aralıkta eksenle sınırladığı alan kaçtır?
!! Tek fonksiyon olduğundan integral **0**; alan $2\int_0^1x^3dx=\frac12$.
** Alan için fonksiyonun işaret değiştirdiği yerde integral bölünür.
@@ 12/matematik/u7/k1
## Genel Denklemden Merkezi Bul
%% cizim | (x − 2)² + (y − 1)² = 9 | cizgi -2,0 6,0 ; cizgi 0,-3 0,5 ; cember 2,1 3 ; nokta 2,1 M(2, 1) ; cizgi 2,1 5,1 ; yazi 3.6,0.6 r = 3
%% akis | Tam kareye tamamlama | x² + y² − 4x − 2y − 4 = 0 > (x² − 4x + 4) + (y² − 2y + 1) = 4 + 4 + 1 > (x − 2)² + (y − 1)² = 9
%% karsi | İki çemberin durumu (d: merkez uzaklığı) | Koşul ; Dışta ayrık: $d>r_1+r_2$ ; Dıştan teğet: $d=r_1+r_2$ ; Kesişen: $|r_1-r_2|<d<r_1+r_2$ ; İçten teğet: $d=|r_1-r_2|$
** $x^2+y^2+Dx+Ey+F=0$ için merkez $\left(-\frac D2,-\frac E2\right)$.
@@ 12/matematik/u7/k2
## Teğet, Yarıçapa Diktir
%% cizim | Çembere P noktasında teğet | cember 0,0 2.5 ; cizgi 0,0 1.5,2 ; cizgi -0.9,3.8 3.9,0.2 ; dik 1.5,2 233 ; nokta 0,0 M ; nokta 1.5,2 P ; yazi 4.1,0.8 teğet
%% karsi | Doğru–çember | h = merkezin doğruya uzaklığı ; Kesmez: $h>r$ ; Teğet: $h=r$ ; İki noktada keser: $h<r$, kiriş $2\sqrt{r^2-h^2}$
$x^2+y^2=25$ çemberine $(3,4)$'te teğet: yarıçapın eğimi $\frac43$, teğetin eğimi $-\frac34$: $3x+4y=25$.
** $x^2+y^2=r^2$'ye $(x_0,y_0)$'daki teğet: $x_0x+y_0y=r^2$.
@@ 12/matematik/u7/ek164-019
## Uzaklık Tek Başına Yeter
%% cizim | h < r: kesen, h = r: teğet, h > r: ayrık | cember 0,0 2 ; nokta 0,0 M ; cizgi -3,1 4,1 ; cizgi -3,2 4,2 ; cizgi -3,3 4,3 ; yazi 4.9,1 kesen ; yazi 4.9,2 teğet ; yazi 4.9,3 ayrık
?? $x^2+y^2=8$ çemberine teğet olan $x+y=k$ doğrularında $k$ kaçtır?
!! $h=\frac{|k|}{\sqrt2}=2\sqrt2\Rightarrow|k|=4$; $k=4$ veya $k=-4$.
** $h=\frac{|ax_0+by_0+c|}{\sqrt{a^2+b^2}}$ ile $r$ karşılaştırılır.
@@ 12/matematik/meb-temel/k1
## Koşulu Önce Yaz
%% karsi | Tanımlı mı? (gerçek sayılarda) | Koşul ; $\sqrt{x-3}$: $x\ge3$ ; $\sqrt[3]{x-3}$: her $x$ ; $a^0$: $a\ne0$ ; $a^{-n}$: $a\ne0$
%% dogru | √(x − 3) + √(7 − x) tanım aralığı | 0..10 ; [3, 7] ikisi birden
Çift dereceli kökte içerisi negatif olamaz; tek derecelide olabilir. $\sqrt{x^2}=|x|$ olduğundan $x=-5$ için sonuç 5'tir, −5 değil. Üslüde $(-2)^4=16$ ama $-2^4=-16$: ayraç anlamı değiştirir.
?? $\sqrt{(1-\sqrt2)^2}$ değerini bul.
!! $1-\sqrt2<0$ olduğundan $|1-\sqrt2|=\sqrt2-1$.
** $\sqrt{x^2}=|x|$.
@@ 12/matematik/meb-temel/k2
## İndirim Üstüne İndirim
%% akis | 1000 TL'lik ürün: %20, sonra %10 indirim | 1000 > × 0,80 = 800 > × 0,90 = 720 > Toplam indirim %28 (30 değil)
%% karsi | Başlangıç değeri bulma | İşlem ; %25 zamla 500 olan: $500\div1{,}25=400$ ; %20 indirimle 240 olan: $240\div0{,}80=300$ ; %20 artıp %20 azalan: $1{,}20\cdot0{,}80=0{,}96$ → %4 kayıp
Yüzde her zaman **bir bütünün** yüzdesidir; ikinci indirimin bütünü yeni fiyattır. Yüzde puan farkı ile yüzde değişimi karıştırma: oran %20'den %25'e çıkarsa artış 5 puan, ama %25'tir.
?? Bir ürün %50 zamlanıp %40 indirilirse son fiyat ilkine göre nasıl değişir?
!! $1{,}5\cdot0{,}6=0{,}9$: **%10 azalır**.
** Son değerden başlangıca dönerken çarpana bölünür.
@@ 12/matematik/meb-temel/k3
## Grafiğe Bakmadan Önce Eksene Bak
%% cubuk | Eksen sıfırdan başlarsa fark küçük görünür (satış, adet) | A=980 ; B=1000
%% karsi | Veri ve örneklem | İyi / Kötü ; Örneklem: her sınıftan rastgele / yalnız basketbol takımı ; Soru: "Haftada kaç gün spor yaparsın?" / "Spor yapmayı seversin, değil mi?" ; Grafik: ekseni sıfırdan başlayan sütun / kesik eksen
Ekseni 970'ten başlatan grafik, %2'lik farkı üç kat gibi gösterir. Zamanla değişim için çizgi, pay için daire, karşılaştırma için sütun uygundur.
?? Sınıfın boy ortalaması için yalnız ilk sıradakiler ölçülürse ne olur?
!! Örneklem **yanlı** olur: öne genellikle kısa boylular oturduğundan ortalama düşük çıkar.
** Sütun grafiğinde dikey eksen sıfırdan başlamalıdır.
@@ 12/matematik/meb-temel/k4
## Ölçek Alanı ve Hacmi Farklı Büyütür
%% karsi | Kenarı 1 olan küp büyütülürse | Kenar 2 / Kenar 3 ; Uzunluk: 2 kat / 3 kat ; Yüzey alanı: 4 kat / 9 kat ; Hacim: 8 kat / 27 kat
%% cizim | Kenar 2 katına çıkınca kareden 4 tane sığar | dolu 0,0 1.5,0 1.5,1.5 0,1.5 ; cokgen 3,0 6,0 6,3 3,3 ; kesik 4.5,0 4.5,3 ; kesik 3,1.5 6,1.5 ; yazi 0.75,-0.5 1 ; yazi 4.5,-0.5 2
Harita: 1/50 000 ölçekte 4 cm = 200 000 cm = 2 km. **Alanda** ölçeğin karesi kullanılır: 1 cm² = 0,25 km². Birim: 1 m² = 10 000 cm², 1 m³ = 1000 L.
?? 1/100 ölçekli planda 12 cm² olan odanın gerçek alanı kaç m²'dir?
!! $12\cdot100^2=120\,000\text{ cm}^2=$ **12 m²**.
** Uzunluk $k$ ise alan $k^2$, hacim $k^3$ kat büyür.
@@ 12/matematik/meb-temel/k5
## Arşimet'in Oranı
%% cizim | Silindire tam sığan küre: hacimler 3 : 2 | cokgen -2,-2 2,-2 2,2 -2,2 ; disk 0,0 2 ; cizgi 0,0 2,0 ; nokta 0,0 ; yazi 1,0.35 r ; yazi 2.6,0 2r
%% karsi | Formüller | Hacim / Yüzey alanı ; Silindir: $\pi r^2h$ / $2\pi r^2+2\pi rh$ ; Küre: $\frac43\pi r^3$ / $4\pi r^2$ ; Koni: $\frac13\pi r^2h$ / $\pi r^2+\pi rl$
$h=2r$ silindirinde $\frac{V_{küre}}{V_{silindir}}=\frac{\frac43\pi r^3}{2\pi r^3}=\frac23$. Silindirin yan yüzü açıldığında kenarları $2\pi r$ ve $h$ olan dikdörtgen olur.
?? Yarıçapı 3 cm olan kürenin hacmi ile aynı yarıçaplı, 4 cm yükseklikteki silindirin hacmini karşılaştır.
!! Küre $\frac43\pi\cdot27=36\pi$; silindir $\pi\cdot9\cdot4=36\pi$. **Eşittir.**
** Kürenin hacmi, onu saran silindirin $\frac23$'üdür.
