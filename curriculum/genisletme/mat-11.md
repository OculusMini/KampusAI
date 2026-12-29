@@ 11/matematik/u1/k1
## Doğru Orantıyı Grafikten Tanımak
Doğru orantı $y=kx$ biçimindedir ve grafiği **mutlaka orijinden** geçer. $y=mx+n$ doğrusunda $n\ne 0$ ise değişim doğrusaldır ama orantılı değildir: taksi ücreti yola göre doğrusal artar, fakat açılış ücreti nedeniyle yol iki katına çıkınca ücret iki katına çıkmaz.
%% grafik | Orantılı ve yalnızca doğrusal değişim | y=2x ; y=x+3 ; x: 0..6 ; y: 0..12 ; nokta (3,6) eşitlik ; eksen x , y
Kontrol yolu: tabloda $\dfrac{y}{x}$ sabitse doğru orantı, yalnızca $\dfrac{\Delta y}{\Delta x}$ sabitse doğrusal fonksiyon vardır.
** $\dfrac{y}{x}$ sabit: doğru orantı. $\dfrac{\Delta y}{\Delta x}$ sabit: doğrusal değişim.
@@ 11/matematik/u1/k2
## Hiperbolün Davranışı
%% grafik | $k>0$ için f(x) = 4/x | y=4/x ; x: -6..6 ; y: -6..6 ; nokta (2,2) (2, 2) ; nokta (-2,-2) (−2, −2)
$x$ sıfıra yaklaştıkça $|y|$ sınırsız büyür; $x$ çok büyüdükçe $y$ sıfıra yaklaşır ama sıfır olmaz. Bu yüzden eksenler **asimptottur**. Eğri orijine göre simetriktir (tek fonksiyon). $k<0$ ise dallar II. ve IV. bölgeye geçer.

**Dikkat:** $f(x)=\dfrac{4}{x}$ her bir aralıkta azalandır; "tüm tanım kümesinde azalan" denmez, çünkü $-2<2$ iken $f(-2)<f(2)$'dir.
** $y=k/x$ eksenleri kesmez; eksenler asimptottur.
@@ 11/matematik/u1/k3
## Problemi Modele Çevirmek
%% akis | Modelleme adımları | Bilinmeyen: birimiyle tanımla > İlişki: oran, fark ya da çarpım > Denklem: tek bilinmeyene indir > Denetle: tanım kümesi ve birim
Bir havuzu A musluğu 6, B musluğu 3 saatte dolduruyorsa bir saatte $\dfrac16+\dfrac13=\dfrac12$ havuz dolar; süre 2 saattir. Süreler toplanmaz, **birim zamandaki işler** toplanır.

Eşitsizlikte negatif sayıyla çarpma ya da bölme yönü değiştirir. Rasyonel denklemde bulunan kök paydayı sıfır yapıyorsa çözüm kümesine alınmaz.
** İşçi–havuz problemlerinde birim zamandaki işler toplanır.
@@ 11/matematik/u1/k4
## Eğim ve Uzaklığı Aynı Şekilde Görmek
%% grafik | A(1, 2) ve B(5, 5) noktalarından geçen doğru | y=0.75x+1.25 ; x: 0..7 ; y: 0..7 ; nokta (1,2) A ; nokta (5,5) B ; veri (1,2) (5,2) (5,5)
Yatay fark 4, dikey fark 3'tür. **Eğim** $m=\dfrac{3}{4}$, **uzaklık** $\sqrt{4^2+3^2}=5$ olur. İkisi de aynı dik üçgenden okunur: eğim kenarların oranı, uzaklık hipotenüstür.

Paralel doğrularda $m_1=m_2$; dik doğrularda $m_1\cdot m_2=-1$. $x=a$ doğrusunun eğimi tanımsız olduğundan bu çarpım kuralı yalnız eğimi olan doğrulara uygulanır.
** Eğim = dikey fark / yatay fark; uzaklık aynı üçgenin hipotenüsüdür.
@@ 11/matematik/u2/k1
## Dörtgenler Ailesi
%% agac | Hangi özellik nereden gelir? | Dörtgen ; Yamuk: en az bir çift kenar paralel ; Paralelkenar: karşılıklı kenarlar paralel, köşegenler birbirini ortalar ; Dikdörtgen: açılar 90°, köşegenler eşit ; Eşkenar dörtgen: kenarlar eşit, köşegenler dik ; Kare: dikdörtgen ve eşkenar dörtgen
Özellikler **kalıtılır**: kare hem dikdörtgen hem eşkenar dörtgen olduğundan köşegenleri eşittir, diktir ve birbirini ortalar. Tersi doğru değildir: köşegenleri eşit her dörtgen dikdörtgen olmaz (ikizkenar yamuk da olabilir).
%% cizim | Eşkenar dörtgende köşegenler | cokgen 0,0 4,3 8,0 4,-3 ; kesik 0,0 8,0 ; kesik 4,3 4,-3 ; dik 4,0 0 ; yazi 2,0.35 e/2 ; yazi 4.5,1.5 f/2
Köşegenleri dik kesişen dörtgenin alanı $\dfrac{e\cdot f}{2}$'dir.
** Kare, dikdörtgen ve eşkenar dörtgenin bütün özelliklerini taşır.
@@ 11/matematik/u2/k2
## Formül Nereden Geliyor?
%% cizim | Bir köşeden çizilen köşegenler altıgeni 4 üçgene ayırır | cokgen 2,0 1,1.73 -1,1.73 -2,0 -1,-1.73 1,-1.73 ; kesik 2,0 -1,1.73 ; kesik 2,0 -2,0 ; kesik 2,0 -1,-1.73 ; yazi 2.3,0 A
Bir köşeden $n-3$ köşegen çizilir ve $n-2$ üçgen oluşur; iç açılar toplamı bu yüzden $(n-2)\cdot180^\circ$'dir. Her köşegen iki köşeden sayıldığı için toplam köşegen $\dfrac{n(n-3)}{2}$ olur.
## İçbükey Çokgen
En az bir iç açısı $180^\circ$'den büyük olan çokgen **içbükeydir**; en az bir köşegeninin tamamı ya da bir parçası dışarıda kalır. İç açı toplamı kuralı içbükeyde de geçerlidir.
%% cizim | Dışbükey ve içbükey dörtgen | cokgen 0,0 3,0 3.4,2 0.4,2.4 ; cokgen 5,0 7,1 9,0 7,3 ; kesik 5,0 9,0 ; yazi 1.6,-0.5 dışbükey ; yazi 7,-0.5 içbükey
?? İçbükey bir beşgenin iç açılarından dördü $70^\circ,60^\circ,80^\circ,90^\circ$'dir. Beşinci açı kaç derecedir?
!! Toplam $(5-2)\cdot180^\circ=540^\circ$'dir. $540^\circ-300^\circ=240^\circ$. Açı $180^\circ$'den büyük olduğu için beşgen gerçekten içbükeydir.
** İçbükey çokgende $180^\circ$'den büyük bir iç açı bulunur; açı toplamı formülü değişmez.
@@ 11/matematik/u3/k1
## Üç Kuralı Bir Arada Kullanmak
Kenarları 5 ve 8 olan üçgende üçüncü kenar $3<x<13$ aralığındadır. En uzun kenarın karesine bakarak açı türü bulunur: $c^2<a^2+b^2$ dar, $c^2=a^2+b^2$ dik, $c^2>a^2+b^2$ geniş açılı.
%% dogru | Üçüncü kenar için olası uzunluklar | 0..15 ; (3, 13) x
%% cizim | 3-4-5 üçgeni | cokgen 0,0 4,0 4,3 ; dik 4,0 90 ; yazi 2,-0.35 4 ; yazi 4.35,1.5 3 ; yazi 1.75,1.75 5 ; aci 0,0 0.8 0 36.9 α
Büyük açının karşısında büyük kenar bulunur. Dik üçgende bu nedenle hipotenüs en uzun kenardır. Sık görülen üçlüler: 3-4-5, 5-12-13, 8-15-17 ve katları.
?? Kenarları 6, 7 ve 10 olan üçgen açılarına göre hangi türdendir?
!! $10^2=100$ ve $6^2+7^2=85$. $100>85$ olduğundan 10'un karşısındaki açı geniştir: üçgen **geniş açılıdır**.
** En uzun kenarın karesi, açı türünü belirler.
@@ 11/matematik/u3/k2
## Benzerliği Şekilde Yakalamak
%% cizim | DE // BC: küçük üçgen büyüğe benzer | cokgen 0,0 8,0 3,6 ; kalin 1.5,3 5.5,3 ; yazi 3,6.5 A ; yazi -0.4,0 B ; yazi 8.4,0 C ; yazi 1.1,3.2 D ; yazi 6,3.2 E
$DE\parallel BC$ ise $\dfrac{AD}{AB}=\dfrac{AE}{AC}=\dfrac{DE}{BC}=k$ olur. Çevreler oranı $k$, **alanlar oranı** $k^2$'dir. Şekilde $k=\dfrac12$ olduğu için üstteki üçgen büyük üçgenin çeyreğidir; yarısı değildir.

En sık hata, $\dfrac{AD}{DB}$ oranını $\dfrac{DE}{BC}$ ile eşitlemektir. $DE$ yalnızca **bütün kenar** $AB$ ile kurulan oranda yer alır.
?? $AD=4$, $DB=2$ ve $DE=6$ ise $BC$ kaçtır ($DE\parallel BC$)?
!! $\dfrac{AD}{AB}=\dfrac{4}{6}=\dfrac{6}{BC}$ olduğundan $BC=9$ bulunur. Paydaya $DB$ değil $AB=6$ yazılır.
** Benzerlik oranı $k$ ise çevreler oranı $k$, alanlar oranı $k^2$'dir.
@@ 11/matematik/u3/k3
## Ağırlık Merkezi ve Alanlar
%% cizim | Kenarortaylar ağırlık merkezinde kesişir | cokgen 0,0 8,0 2,6 ; kesik 0,0 5,3 ; kesik 8,0 1,3 ; kesik 2,6 4,0 ; nokta 3.33,2 G
Ağırlık merkezi $G$, kenarortayı köşeden itibaren $2:1$ oranında böler. Üç kenarortay üçgeni **alanları eşit altı parçaya** ayırır.

Açıortay ise alanı eşit bölmez: $\dfrac{BN}{NC}=\dfrac{AB}{AC}$ olduğundan parçaların alanları da kenarlar oranındadır. Yükseklikleri ortak üçgenlerde alanlar oranı tabanlar oranına eşittir; iki teoremi birleştiren fikir budur.
** Kenarortay alanı ikiye böler, açıortay kenarlar oranında böler.
@@ 11/matematik/u4/k1
## Permütasyon mu, Kombinasyon mu?
%% agac | Karar soruları | Sıra değişince sonuç değişir mi? ; Evet – permütasyon: başkan ve yardımcı seçmek, şifre oluşturmak, yarışta ilk üç ; Hayır – kombinasyon: iki temsilci seçmek, takım kurmak, el sıkışma
5 kişiden başkan ve yardımcı $P(5,2)=20$, iki temsilci $C(5,2)=10$ yolla seçilir. Her ikili $2!$ kez sıralandığı için $P(n,r)=C(n,r)\cdot r!$ olur.
## Koşullu Sayma
"En az bir" sorularında tümünden **hiç** durumunu çıkarmak kısa yoldur. "Yan yana" denirse grup tek nesne sayılır, sonra kendi içinde sıralanır: 5 kişiden 2'si yan yana ise $4!\cdot2!=48$.
** "En az bir" = tüm durumlar − hiç.
@@ 11/matematik/u4/k2
## Dağılımı Okumak
%% cubuk | İki zar atışında toplamın olasılığı (36 üzerinden) | Toplam 2=1 ; Toplam 4=3 ; Toplam 6=5 ; Toplam 7=6 ; Toplam 8=5 ; Toplam 10=3 ; Toplam 12=1
Toplamların olasılıkları eşit değildir; 7'yi veren 6 sıralı ikili vardır. Olasılıkta payda, **eş olası** sonuçların sayısı olmalıdır.

Veri yorumlarken ortalama uç değerden etkilenir, ortanca daha dirençlidir. Yayılım için **açıklık**, **çeyrekler açıklığı** ve **standart sapma** karşılaştırılır: ortalamaları eşit iki sınıftan standart sapması küçük olan daha tutarlıdır.
** Klasik olasılıkta sonuçlar eş olası olmalıdır.
@@ 11/matematik/u4/k3
## İki Yönlü Tabloda Koşul
%% karsi | 40 öğrencide spor ve gözlük | Gözlüklü / Gözlüksüz / Toplam ; Spor yapan: 6 / 18 / 24 ; Yapmayan: 4 / 12 / 16 ; Toplam: 10 / 30 / 40
"Spor yaptığı bilinen birinin gözlüklü olması": örnek uzay 24'e iner, $P=\dfrac{6}{24}=\dfrac14$. Tüm sınıfta gözlüklü oranı da $\dfrac{10}{40}=\dfrac14$ olduğu için iki olay **bağımsızdır**.
## İlişkililik
Satır oranları birbirinden belirgin biçimde farklıysa iki kategorik değişken **ilişkilidir**. Bu, birinin diğerine neden olduğunu göstermez. Bağımsız olaylar ile ayrık olaylar da karıştırılmaz: olasılığı sıfır olmayan ayrık olaylar bağımsız olamaz.
%% hazir | Koşullu olasılık ağacı | Koşullu olasılık ağacı
** $P(A|B)=P(A)$ ise $A$ ile $B$ bağımsızdır.
@@ 11/matematik/u4/k4
## Terimi Doğrudan Bulmak
%% katman | Pascal üçgeni: her sayı üstündeki iki sayının toplamıdır | $n=0$: 1 ; $n=1$: 1 – 1 ; $n=2$: 1 – 2 – 1 ; $n=3$: 1 – 3 – 3 – 1 ; $n=4$: 1 – 4 – 6 – 4 – 1
$(x+y)^n$ açılımında baştan $(r+1)$. terim $\binom{n}{r}x^{n-r}y^r$'dir. Üsler toplamı hep $n$, terim sayısı $n+1$'dir. **Katsayılar toplamı** için değişkenlere 1, **sabit terim** için 0 yazılır (polinom açılımında).

Eksiyi unutma: $(x-2)^5$ açılımında $y=-2$ alınır; çift sıradaki terimler negatif olur.
** Baştan $(r+1)$. terim: $\binom{n}{r}x^{n-r}y^{r}$.
@@ 11/matematik/u4/meb-nicel
## Serpme Diyagramı ve Korelasyon
%% grafik | Çalışma süresi ile sınav notu | sacilim (1,45) (2,52) (3,50) (4,63) (5,68) (6,66) (7,80) (8,85) ; kesik y=5.7x+38 ; x: 0..9 ; y: 30..95 ; eksen çalışma (saat) , not
Her nokta bir öğrenciyi gösterir. Noktalar soldan sağa yükseliyorsa ilişki **pozitif**, alçalıyorsa **negatif**, belirgin bir yön yoksa ilişki zayıftır. **Korelasyon katsayısı** $r$, $-1$ ile $1$ arasındadır; $|r|$ 1'e yaklaştıkça noktalar bir doğruya yaklaşır.
%% dogru | r değerinin yorumu | -1..1 ; nokta -1 tam negatif ; nokta 0 doğrusal ilişki yok ; nokta 1 tam pozitif
## Bölgelere Göre Sayım Oranı
Ortalama ya da ortancalardan geçen yatay ve düşey iki doğru düzlemi dört bölgeye ayırır. Sağ üst ile sol altta $a$, diğer iki bölgede $b$ nokta varsa $\dfrac{a-b}{a+b}$ oranı ilişkinin yönü ve gücü için hızlı bir ölçüdür. 8 noktanın 7'si I. ve III. bölgedeyse oran $\dfrac{7-1}{8}=0{,}75$ olur.
## Korelasyon Neden Değildir
Dondurma satışı ile boğulma olayları birlikte artar; ikisini de artıran **sıcak hava**dır. Üçüncü değişkeni sormadan "biri diğerine yol açıyor" denmez. Tek bir aykırı nokta da $r$ değerini belirgin biçimde değiştirebilir.
?? 20 noktanın 16'sı I. ve III., 4'ü II. ve IV. bölgededir. Sayım oranını bulup yorumla.
!! $\dfrac{16-4}{20}=0{,}6$. Oran pozitif olduğu için değişkenler birlikte artma eğilimindedir; 1'e tam yakın olmadığından ilişki orta düzeydedir.
** $r$ yönü ve doğrusal ilişkinin gücünü verir; nedenselliği vermez.
** Sayım oranı: (I. ve III. bölge − II. ve IV. bölge) / toplam.
@@ 11/matematik/u5/k1
## Bire Bir, Örten, Tek, Çift
%% karsi | Fonksiyon nitelikleri | Tanım / Grafikte test ; Bire bir: farklı girdiler farklı çıktı verir / her yatay doğru en çok bir kez keser ; Örten: değer kümesinde boşta eleman kalmaz / görüntü kümesi = değer kümesi ; Çift: $f(-x)=f(x)$ / y eksenine göre simetrik ; Tek: $f(-x)=-f(x)$ / orijine göre simetrik
$f(x)=x^2$ gerçek sayılarda ne bire birdir ne de örtendir; tanım kümesi $[0,\infty)$, değer kümesi $[0,\infty)$ alınırsa ikisi de olur. Nitelik yalnız kurala değil, **kümelere** de bağlıdır.
## Fonksiyonun İşareti
%% grafik | f(x) = x² − 2x − 3 | y=x^2-2x-3 ; x: -3..5 ; y: -5..8 ; nokta (-1,0) −1 ; nokta (3,0) 3 ; nokta (1,-4) tepe
Grafik $x$ ekseninin üstündeyken $f(x)>0$, altındayken $f(x)<0$'dır. Burada $(-1,3)$ aralığında negatif, dışında pozitiftir. İşaret ile artanlık farklı şeylerdir: $(-\infty,-1)$ aralığında fonksiyon pozitif ama azalandır.
?? $f(x)=x^3-x$ fonksiyonu tek mi, çift mi?
!! $f(-x)=(-x)^3-(-x)=-x^3+x=-(x^3-x)=-f(x)$. Fonksiyon **tektir**; grafiği orijine göre simetriktir.
** Yatay doğru testi bire birliği, görüntü kümesi örtenliği gösterir.
** İşaret grafiğin eksene göre yerini, artanlık yönünü anlatır.
@@ 11/matematik/u5/k2
## Kalan Teoremini Kullanmak
%% akis | $P(x)$'i $(x-a)$'ya bölünce kalan | Böleni sıfırla: $x-a=0$ > Kök: $x=a$ > Yerine yaz: $P(a)$ > Kalan: $P(a)$
$P(x)=x^3-2x+5$ için $(x-1)$'e bölümden kalan $P(1)=4$'tür. $P(a)=0$ ise $(x-a)$ bir **çarpandır**. İkinci dereceden bir bölende kalan en çok birinci derecedendir ve $ax+b$ biçiminde aranır.

$P(x)\cdot Q(x)$'in derecesi derecelerin toplamıdır. Toplamada ise baş terimler birbirini götürebilir; derece küçülebilir.
** $P(a)=0 \Leftrightarrow (x-a)$, $P(x)$'in çarpanıdır.
@@ 11/matematik/u5/k3
## Dönüşümü Adım Adım Çizmek
%% grafik | y = x² grafiğinden y = (x − 2)² + 1'e | kesik y=x^2 ; y=(x-2)^2+1 ; x: -3..5 ; y: -1..8 ; nokta (0,0) O ; nokta (2,1) (2, 1)
Parantez **içindeki** değişim yatay ve ters yönlü çalışır: $f(x-2)$ sağa 2 birim. **Dışındaki** değişim düşey ve doğrudan etkilidir: $+1$ yukarı 1 birim. $f(2x)$ grafiği yatayda yarıya sıkıştırır; $2f(x)$ düşeyde iki katına gerer.

Birden çok dönüşümde önce germe ve yansıma, sonra öteleme uygulamak hatayı azaltır: $-f(x)+3$ önce yansır, sonra 3 yukarı çıkar.
** İçerideki $-a$ sağa, dışarıdaki $+b$ yukarı öteler.
@@ 11/matematik/u5/k4
## İşaret Tablosundan Çözüm Kümesine
%% dogru | $x^2-x-6\le 0$ çözümü | -5..6 ; [-2, 3] çözüm
$x^2-x-6=(x-3)(x+2)$. Kökler $-2$ ve $3$; baş katsayı pozitif olduğundan **kökler arasında** ifade negatiftir. $\le$ olduğu için uçlar dahildir. $\Delta<0$ ise işaret hiç değişmez; ifade her yerde baş katsayının işaretini taşır.

Parabol ile doğru için ortak denklemde $\Delta>0$ iki noktada kesişme, $\Delta=0$ teğetlik, $\Delta<0$ kesişmeme demektir.
** Kökler arasında işaret, baş katsayının işaretinin tersidir.
@@ 11/matematik/u5/ek164-009
## Genliği ve Periyodu Grafikten Okumak
%% grafik | y = 2 sin(2x) ile y = sin x | y=2sin(2x) ; y=sin(x) ; x: 0..6.4 ; y: -2.6..2.6 ; nokta (3.1416,0) π
$y=a\sin(bx+c)+d$ için genlik $|a|$, periyot $\dfrac{2\pi}{|b|}$, orta çizgi $y=d$'dir. Görüntü kümesi $[d-|a|,\,d+|a|]$ olur. Grafikten genlik okurken en büyük değeri değil, **en büyük ile en küçük farkının yarısını** al.
?? En büyük değeri 7, en küçük değeri 1 olan sinüs grafiğinde genlik ve orta çizgi nedir?
!! Genlik $\dfrac{7-1}{2}=3$, orta çizgi $y=\dfrac{7+1}{2}=4$'tür.
** Genlik = (en büyük − en küçük) / 2; periyot = $2\pi/|b|$.
@@ 11/matematik/u6/k1
## Teğet ve Daire Dilimi
%% cizim | Teğet, değme noktasındaki yarıçapa diktir | cember 0,0 3 ; cizgi 0,0 3,0 ; cizgi 3,-3 3,5 ; kesik 0,0 3,4 ; dik 3,0 90 ; nokta 0,0 O ; nokta 3,4 P ; yazi 1.5,-0.4 r
Dışındaki $P$ noktasından çizilen iki teğet parçası eşittir. $OP=5$, $r=3$ ise teğet $\sqrt{5^2-3^2}=4$ birimdir.

Merkez açısı $\alpha$ olan dilim, dairenin $\dfrac{\alpha}{360}$'ıdır; yay $\dfrac{\alpha}{360}\cdot2\pi r$, alan $\dfrac{\alpha}{360}\cdot\pi r^2$ olur. İkisi arasındaki kısa bağ: alan $=\dfrac{\text{yay}\cdot r}{2}$.
** Teğet–yarıçap dikliği, Pisagor uygulamasının kapısıdır.
@@ 11/matematik/u6/k2
## Açınım ve Ölçek
%% cizim | Küpün açınımı: 6 eş kare | cokgen 1,0 2,0 2,1 1,1 ; cokgen 0,1 1,1 1,2 0,2 ; cokgen 1,1 2,1 2,2 1,2 ; cokgen 2,1 3,1 3,2 2,2 ; cokgen 3,1 4,1 4,2 3,2 ; cokgen 1,2 2,2 2,3 1,3
Kenar $a$ ise yüzey alanı $6a^2$, hacim $a^3$, cisim köşegeni $a\sqrt3$'tür. Kenar 2 katına çıkınca alan 4, hacim 8 katına çıkar. Bu yüzden büyük hayvanlar vücutlarına oranla daha az ısı kaybeder.

Dik prizmada her zaman: hacim = taban alanı · yükseklik; yanal alan = taban çevresi · yükseklik.
** Uzunluk $k$ kat ise alan $k^2$, hacim $k^3$ kat olur.
@@ 11/matematik/u6/k3
## Üç Yüksekliği Ayırmak
%% cizim | Kare piramitte yükseklik, yan yüz yüksekliği ve taban | cokgen 0,0 6,0 8,2 4,6.5 ; cizgi 6,0 4,6.5 ; kesik 0,0 2,2 8,2 ; kesik 2,2 4,6.5 ; kalin 4,1 4,6.5 ; kesik 4,1 7,1 ; cizgi 7,1 4,6.5 ; yazi 3.65,3.4 h ; yazi 6.1,3.4 y ; yazi 5.3,0.65 a/2
Kare piramitte $y^2=h^2+\left(\dfrac a2\right)^2$ bağı vardır: $h$ cisim yüksekliği, $y$ yan yüz yüksekliğidir. **Hacimde** $h$, **yanal alanda** $y$ kullanılır.

$a=6$, $h=4$ ise $y=5$; yanal alan $4\cdot\dfrac{6\cdot5}{2}=60$, hacim $\dfrac{36\cdot4}{3}=48$ olur.
** Hacim $\frac13$ taban · $h$; yanal alan yan yüz yüksekliğiyle bulunur.
@@ 11/matematik/u6/k4
## Hacimlerin Oranı
%% cubuk | Aynı r ve h = 2r için hacimler (koni = 1) | Koni=1 ; Küre=2 ; Silindir=3
Yarıçapı $r$, yüksekliği $2r$ olan silindirin içine tam sığan küre silindirin $\dfrac23$'ü, koni $\dfrac13$'ü kadardır. Arşimet'in ünlü sonucu budur.
%% cizim | Koninin dik kesiti: r, h ve ana doğru l | cokgen -3,0 3,0 0,4 ; kesik 0,0 0,4 ; dik 0,0 0 ; yazi 1.4,-0.4 r ; yazi -0.35,1.7 h ; yazi 2,2.2 l
Koni açılınca yarıçapı $l$, yayı $2\pi r$ olan dilim çıkar; açısı $\alpha=360^\circ\cdot\dfrac{r}{l}$'dir.
** Aynı $r$ ve $h=2r$ için koni : küre : silindir = 1 : 2 : 3.
@@ 11/matematik/meb-trigonometri/k1
## Yönlü Açı ve Esas Ölçü
**Yönlü açı** saat yönünün tersine pozitif, saat yönünde negatiftir. **Esas ölçü**, açının $[0^\circ,360^\circ)$ aralığındaki karşılığıdır: $1000^\circ=2\cdot360^\circ+280^\circ$, esas ölçü $280^\circ$. Negatifte tur eklenir: $-50^\circ\to310^\circ$. Radyanda: $\dfrac{17\pi}{5}-2\pi=\dfrac{7\pi}{5}$.
%% cizim | Birim çemberde 60°: x = cos, y = sin | cember 0,0 1 ; cizgi -1.25,0 1.25,0 ; cizgi 0,-1.2 0,1.25 ; ok 0,0 0.5,0.866 ; kesik 0.5,0 0.5,0.866 ; aci 0,0 0.2 0 60 60° ; nokta 0.5,0.866 P(1/2, √3/2)
$P$ noktasının birinci bileşeni kosinüs, ikincisi sinüstür. Bu yüzden ikisi de $[-1,1]$ aralığında kalır.
%% grafik | Açı büyürken P'nin yüksekliği: y = sin x, y = cos x | y=sin(x) ; y=cos(x) ; x: 0..6.4 ; y: -1.4..1.4
?? $-790^\circ$'nin esas ölçüsü kaç derecedir?
!! $-790^\circ+3\cdot360^\circ=290^\circ$. Sonuç $0^\circ$ ile $360^\circ$ arasında olduğundan esas ölçü $290^\circ$'dir.
** Esas ölçü, tam turlar atıldıktan sonra kalan $[0^\circ,360^\circ)$ açısıdır.
@@ 11/matematik/meb-trigonometri/k2
## Dönme Dolap Modeli
%% grafik | h(t) = 12 − 10 cos(πt/6): 12 dakikada bir tur | y=12-10cos(pi*x/6) ; x: 0..24 ; y: 0..24 ; nokta (6,22) en üst ; nokta (12,2) en alt ; kesik y=17 ; eksen süre (dk) , yükseklik (m) ; gizle
Orta yükseklik 12, genlik 10, periyot $\dfrac{2\pi}{\pi/6}=12$ dakikadır. "Yükseklik 17 m olduğunda" sorusu $\cos\dfrac{\pi t}{6}=-\dfrac12$ denklemini verir: ilk turda $t=4$ ve $t=8$. Kesikli çizgi ile eğrinin **iki** kez kesişmesi, neden tek çözüm yazılmayacağını gösterir.
** Bir periyotta genellikle iki çözüm vardır; istenen aralıktaki hepsi yazılır.
@@ 11/matematik/meb-ustel-log/k1
## Üstel ile Logaritma: Simetrik Grafikler
%% grafik | y = 2^x ile tersi, y = x doğrusuna göre simetriktir | y=2^x ; y=ln(x)/ln(2) @ 0.02..8 ; kesik y=x ; x: -4..8 ; y: -4..8 ; nokta (2,4) (2, 4) ; nokta (4,2) (4, 2)
Ters fonksiyonda girdi ile çıktı yer değiştirir. $2^x$'in tanım kümesi $\mathbb R$, görüntü kümesi $(0,\infty)$; logaritmanınki bunun tersidir. Taban $0<a<1$ ise üstel fonksiyon azalır: ilaç miktarının vücutta yarılanması böyledir.
** $a>1$ artan, $0<a<1$ azalan üstel fonksiyon verir.
@@ 11/matematik/meb-ustel-log/k2
## Doğal Logaritma
Tabanı $e\approx2{,}718$ olan logaritma **doğal logaritmadır**: $\ln x=\log_e x$. Sürekli büyüme $N(t)=N_0e^{kt}$ ile yazıldığında üsteki $t$, $\ln$ alınarak indirilir.
%% akis | $500e^{0{,}1t}=2000$ denkleminin çözümü | Yalnız bırak: $e^{0{,}1t}=4$ > ln al: $0{,}1t=\ln 4$ > Hesapla: $t\approx13{,}9$
%% grafik | y = ln x | y=ln(x) @ 0.02..8 ; x: -1..8 ; y: -4..3 ; nokta (1,0) (1, 0) ; nokta (2.718,1) (e, 1)
$\ln1=0$, $\ln e=1$. Logaritmanın içi **pozitif** olmalıdır; $\ln(x-3)$ için $x>3$ gerekir.
?? $\ln(x-1)+\ln(x+1)=\ln 8$ denklemini çöz.
!! $(x-1)(x+1)=8\Rightarrow x^2=9$, $x=\pm3$. Logaritmaların içi pozitif olmalı: $x>1$. Çözüm yalnız $x=3$'tür.
** $\ln x$ tabanı $e$ olan logaritmadır; tanım için $x>0$ gerekir.
@@ 11/matematik/meb-fonksiyon/k1
## Bileşkenin Yolu
%% akis | $(f\circ g)(3)$, $g(x)=x+2$ ve $f(x)=x^2$ | Girdi: 3 > Önce g: $g(3)=5$ > Sonra f: $f(5)=25$ > Sonuç: 25
$(g\circ f)(3)=g(9)=11$ olduğundan sıra değişince sonuç değişir. Bileşkenin tanımlı olması için $g$'nin çıktısı $f$'nin tanım kümesinde olmalıdır: $f(x)=\sqrt x$, $g(x)=x-4$ ise $f\circ g$ yalnız $x\ge4$ için tanımlıdır.
** Bileşkede sağdaki fonksiyon önce uygulanır.
@@ 11/matematik/meb-fonksiyon/k2
## İki Grafiği Toplamak
%% grafik | f, g ve f + g | y=x+1 ; y=-0.5x+2 ; y=0.5x+3 ; x: -2..6 ; y: -2..8 ; nokta (2,4) (2, 4)
Aynı $x$ için yükseklikler toplanır: $f(2)=3$, $g(2)=1$, $(f+g)(2)=4$. İşlemler yalnız **ortak tanım kümesinde** yapılır; bölümde ayrıca paydanın sıfır olduğu noktalar çıkarılır.
%% venn | Tanım kümesi: $f(x)=\sqrt{x}$, $g(x)=\sqrt{5-x}$ | f: $x\ge0$ ; g: $x\le5$ ; ortak: $0\le x\le5$
** $f\pm g$ ve $f\cdot g$ ortak tanım kümesinde, $f/g$ ayrıca $g(x)\ne0$ iken tanımlıdır.
@@ 11/matematik/meb-nicelik/k1
## Tablodan Karar Vermek
%% grafik | 3 kg'ı 24 TL olan ürün: ücret = 8 · kütle | y=8x ; x: 0..6 ; y: 0..50 ; nokta (3,24) (3, 24) ; eksen kütle (kg) , ücret (TL)
Birim fiyat $\dfrac{24}{3}=8$ TL/kg, grafiğin eğimidir. "3 al 2 öde" kampanyasında grafik doğru olmaktan çıkar; orantı bozulur. Günlük hayatta orantı varsaymadan önce sabit ücret ya da indirim olup olmadığını sor.
** Birim fiyat, doğru orantı grafiğinin eğimidir.
@@ 11/matematik/meb-nicelik/k2
## Çarpım Sabitse
%% grafik | 240 km'lik yol: süre = 240 / hız | y=240/x ; x: 20..120 ; y: 0..12 ; nokta (60,4) 60 km/sa ; nokta (80,3) 80 km/sa ; eksen hız (km/sa) , süre (sa)
Hız 60'tan 80'e çıkınca süre 1 saat kısalır; 80'den 100'e çıkınca yalnız 0,6 saat kısalır. **Eşit artışlar eşit kazanç vermez**; ters orantının en önemli yorumu budur. Hız %25 artarsa süre $\dfrac{1}{1{,}25}=0{,}8$ katına, yani %20 azalır.
** Ters orantıda biri $k$ katına çıkarsa diğeri $\frac1k$ katına iner.
@@ 11/matematik/meb-nicelik/k3
## Hangi Model Ne Zaman?
%% karsi | Tablodaki ipucu | Doğrusal / Rasyonel ; Sabit kalan: farklar / çarpım $x\cdot y$ ; Grafik: doğru / hiperbol ; Örnek: abonelik + kullanım ücreti / kişi başı düşen kira
Aylık 100 TL sabit ücreti ve kullanım başına 5 TL'si olan hizmette toplam ücret $5x+100$ (doğrusal), **kullanım başına ortalama** ücret $\dfrac{5x+100}{x}=5+\dfrac{100}{x}$ (rasyonel) olur. $x$ büyüdükçe ortalama 5'e yaklaşır, 5'e inmez.
** Ortalama maliyet modelleri çoğu zaman rasyoneldir.
@@ 11/matematik/meb-geometri/k1
## Yamuğun Alanı Neden Böyle?
%% cizim | Yamuk: orta taban ve yükseklik | cokgen 0,0 8,0 6,3 2,3 ; kesik 1,1.5 7,1.5 ; kesik 2,0 2,3 ; yazi 4,-0.4 a ; yazi 4,3.4 c ; yazi 4,1.85 (a + c)/2 ; yazi 2.35,0.7 h
Aynı yamuktan bir tane daha ters çevrilip eklenirse tabanı $a+c$ olan paralelkenar oluşur; yamuk bunun yarısıdır: $\dfrac{(a+c)h}{2}$. Yani alan, **orta taban ile yüksekliğin çarpımıdır**. Eğik kenar yükseklik değildir; soruda verilse de formüle yazılmaz.
** Yamuk alanı = orta taban · yükseklik.
@@ 11/matematik/meb-geometri/k2
## Döşeme Sorusu
%% cubuk | Düzgün çokgenlerde bir iç açı (derece) | Üçgen=60 ; Kare=90 ; Beşgen=108 ; Altıgen=120 ; Sekizgen=135
Tek tür düzgün çokgenle boşluksuz döşeme için iç açı $360$'ı tam bölmelidir: yalnız **üçgen, kare ve altıgen** uygundur. Beşgende $360:108$ tam sayı değildir. Dış açılar toplamı kenar sayısından bağımsız $360^\circ$ olduğundan bir dış açı $\dfrac{360^\circ}{n}$ ile hızlı bulunur.
** Bir dış açı $360^\circ/n$; iç açı bunun bütünleridir.
@@ 11/matematik/meb-veri/k1
## Araştırmanın Beş Adımı
%% dongu | İstatistiksel araştırma döngüsü | Soruyu kur > Veri topla > Grafikle göster > Yorumla > Yeni soru sor
%% grafik | Negatif ilişki: ekran süresi ve uyku | sacilim (1,8.6) (2,8.4) (3,7.9) (4,7.6) (5,6.9) (6,6.8) (7,6.1) ; kesik y=-0.42x+9.15 ; x: 0..8 ; y: 5..10 ; eksen ekran süresi (sa) , uyku (sa)
Kesikli doğru **eğilim çizgisidir**; veri aralığının dışına uzatılarak yapılan tahmin güvenilir değildir. Örneklem küçükse ya da tek sınıftan alınmışsa sonuç bütün öğrencilere genellenmez.
** Eğilim çizgisi yalnız verinin bulunduğu aralıkta güvenle kullanılır.
