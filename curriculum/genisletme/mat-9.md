@@ 9/matematik/t1/k1
## Üs ile Kök Arasındaki Köprü
%% karsi | Aynı sayı, iki gösterim | Köklü / Üslü ; Karekök: $\sqrt{a}$ / $a^{1/2}$ ; Küpkök: $\sqrt[3]{a}$ / $a^{1/3}$ ; Genel: $\sqrt[n]{a^m}$ / $a^{m/n}$ ; Örnek: $\sqrt[3]{8^2}=4$ / $8^{2/3}=4$
%% grafik | Üs arttıkça hızlanan büyüme | y=2^x ; kesik y=2x ; x: 0..5 ; y: 0..32 ; nokta (3,8) 2³ = 8 ; nokta (5,32) 2⁵ = 32 ; eksen x , y
Sık yapılan iki hata: $(-2)^4=16$ iken $-2^4=-16$'dır; ayrıca $\sqrt{a^2}=|a|$ olduğundan $\sqrt{(-3)^2}=3$ bulunur, $-3$ değil. Toplama, kök içine dağılmaz: $\sqrt{9+16}=5$, oysa $\sqrt9+\sqrt{16}=7$.
** $\sqrt{a^2}=|a|$ ve $\sqrt[n]{a^m}=a^{m/n}$ (tanımlı olduğu yerde).
@@ 9/matematik/t1/k2
## Birleşim, Kesişim ve Fark Çizerek Bulunur
%% dogru | A = [−3, 2) ve B = (−1, 4] | -5..5 ; [-3, 2) A ; (-1, 4] B
İki şeridin **üst üste geldiği** yer kesişim: $A\cap B=(-1,2)$. **En az birinin** bulunduğu yer birleşim: $A\cup B=[-3,4]$. Yalnız $A$'da kalan bölüm fark: $A\setminus B=[-3,-1]$. Uçlara tek tek bakılır: $-1$, $B$'de olmadığı için farka **dâhildir**.
** Farkta, çıkarılan aralığın açık ucu sonuçta kapalı olur.
@@ 9/matematik/t1/k3
## Kümeler İç İçedir
%% hazir | Sayı kümeleri | Sayı kümeleri
$\mathbb N\subset\mathbb Z\subset\mathbb Q\subset\mathbb R$. Bir sayının irrasyonel olup olmadığını **sadeleştirdikten sonra** söyle: $\sqrt{49}=7$ doğal sayıdır; $\sqrt{50}=5\sqrt2$ irrasyoneldir. İki irrasyonelin toplamı ya da çarpımı rasyonel olabilir: $\sqrt2\cdot\sqrt8=4$. Bu yüzden irrasyonel sayılar kümesi toplama ve çarpmaya göre kapalı değildir.
?? $0{,}\overline{27}$ sayısı hangi kümelere aittir?
!! $0{,}\overline{27}=\frac{27}{99}=\frac{3}{11}$ olduğundan rasyonel ve gerçek sayıdır; tam sayı değildir.
** Devirli ondalık sayılar rasyoneldir.
@@ 9/matematik/t1/k4
## Özdeşliği Alanla Görmek
%% cizim | (a + b)² = a² + 2ab + b² | dolu 0,0 3,0 3,3 0,3 ; cokgen 3,0 5,0 5,3 3,3 ; cokgen 0,3 3,3 3,5 0,5 ; dolu 3,3 5,3 5,5 3,5 ; yazi 1.5,1.5 a² ; yazi 4,1.5 ab ; yazi 1.5,4 ab ; yazi 4,4 b² ; yazi 1.5,-0.5 a ; yazi 4,-0.5 b
Çıkarma ve bölmede değişme özelliği yoktur: $5-3\neq3-5$. Bir iddiayı çürütmek için **tek karşı örnek** yeter; doğru olduğunu göstermek içinse genel ispat gerekir. Örneğin "her $a,b$ için $(a+b)^2=a^2+b^2$" iddiasını $a=b=1$ çürütür: $4\neq2$.
## Önermenin Değili
%% karsi | Önerme ve değili | Önerme / Değili ; Eşitlik: $x=3$ / $x\neq3$ ; Eşitsizlik: $x<5$ / $x\ge5$ ; Ve: $p\land q$ / $p'\lor q'$ ; Veya: $p\lor q$ / $p'\land q'$
"**Ancak ve ancak**" ($p\Leftrightarrow q$), iki yönün de doğru olduğunu söyler: "$n^2$ çifttir ancak ve ancak $n$ çifttir."
** Tek karşı örnek, "her" ile başlayan iddiayı çürütür.
@@ 9/matematik/t2/k1
## Eğim ve Sabit Terim Neyi Değiştirir?
%% grafik | Aynı eğim, farklı sabit | y=x ; y=x+2 ; kesik y=2x ; x: -4..4 ; y: -5..6 ; nokta (0,2) kesişim ; nokta (-2,0) sıfır
$f(x)=ax+b$'de $x$ **bağımsız**, $f(x)$ **bağımlı** değişkendir. $a>0$ ise artan, $a<0$ ise azalan, $a=0$ ise **sabit fonksiyondur**. Fonksiyonun **sıfırı** $-\frac ba$'dır; işaret bu noktada değişir. $f(x)=x+2$, $x<-2$ iken negatif, $x>-2$ iken pozitiftir.

Doğrusal fonksiyonun $\mathbb R$'de maksimumu ya da minimumu yoktur; fakat $[1,4]$ gibi kapalı bir aralıkta en büyük ve en küçük değer uçlarda alınır.
** Artan doğrusal fonksiyon kapalı aralıkta minimumunu sol, maksimumunu sağ uçta alır.
@@ 9/matematik/t2/k2
## V Harfini Taşımak
%% grafik | f(x) = |x − 2| − 1 | y=abs(x-2)-1 ; kesik y=abs(x) ; x: -3..6 ; y: -2..5 ; nokta (2,-1) tepe ; nokta (1,0) ; nokta (3,0)
**Parçalı gösterim** mutlak değeri kaldırır: $|x-2|=\begin{cases}x-2,&x\ge2\\-x+2,&x<2\end{cases}$. Buradan $f$, $(-\infty,2]$ üzerinde azalan, $[2,\infty)$ üzerinde artandır; minimumu $-1$, sıfırları $1$ ve $3$'tür. Grafikte $1<x<3$ iken $f(x)<0$ olduğu doğrudan görülür.
** $a|x-r|+k$ için tepe noktası $(r,k)$'dır.
@@ 9/matematik/t2/k3
## Denklemi Grafikten Okumak
%% grafik | Hangi tarife ne zaman ucuz? | y=20+5x ; y=8x ; x: 0..12 ; y: 0..95 ; nokta (6.667,53.33) eşitlik ; eksen kullanım , ücret
A tarifesi 20 TL sabit ve birim başına 5 TL; B tarifesi birim başına 8 TL. $20+5x=8x$ denkleminin çözümü $x=\frac{20}{3}\approx6{,}7$'dir. $x<6{,}7$ iken B, daha çok kullanımda A ucuzdur. Kullanım tam sayıysa 7 birimden başlayarak A seçilir: **sonuç bağlama göre yorumlanır**.
%% dogru | |x − 1| < 3 çözümü: (−2, 4) | -5..6 ; (-2, 4) çözüm ; nokta 1 merkez
** Eşitsizlik negatif sayıyla çarpılınca yön değiştirir.
@@ 9/matematik/t2/ek164-001
## Üç Koşulu Birlikte Sağlamak
%% dogru | Üç aralığın kesişimi [1, 3) | -4..6 ; [-2, 3) A ; [1, 5] B ; (-3, 4) C
Kesişimin **sol ucu**, sol uçların en büyüğü; **sağ ucu**, sağ uçların en küçüğüdür. Uç yalnız bütün aralıklarda varsa kapalıdır. Sol uç sağ uçtan büyük çıkarsa kesişim boş kümedir.
?? $[0,4)\cap(4,7]$ kümesini bul.
!! Ortak nokta yalnız 4 olabilirdi; ancak 4 iki aralıkta da yoktur. Kesişim $\varnothing$'dir.
** Kesişim: en büyük sol uç ile en küçük sağ uç arası.
@@ 9/matematik/t3/k1
## Açı Toplamı Neden 180°?
%% cizim | Tabana paralel çizilen doğru | cokgen 0,0 6,0 2,3 ; kesik -1,3 7,3 ; aci 0,0 0.8 0 56 α ; aci 6,0 0.9 143 180 β ; yazi 1.1,2.75 α ; yazi 3.3,2.75 β ; yazi 2.05,2.2 θ
Tepe noktasından tabana paralel çizildiğinde iç ters açılar $\alpha$ ve $\beta$ yukarıya taşınır; $\alpha+\theta+\beta$ bir doğru açı oluşturur.
%% cizim | Kenar büyüdükçe karşısındaki açı büyür | cokgen 0,0 7,0 2,3 ; yazi 3.5,-0.45 7 (en uzun) ; yazi 0.4,1.8 3,6 ; yazi 5,1.9 5,8 ; yazi 2.4,1.7 en büyük açı
Üçgen eşitsizliği: $|b-c|<a<b+c$. Kenarları 4 ve 9 olan üçgende üçüncü kenar $5<x<13$; tam sayı değeri 6'dan 12'ye **7 tanedir**.
** Üçüncü kenar, farktan büyük toplamdan küçüktür.
@@ 9/matematik/t4/k1
## Dönüşümü Koordinatla İzlemek
%% cizim | Üçgenin y eksenine göre yansıması ve ötelenmesi | dolu 1,1 4,1 1,3 ; cokgen -1,1 -4,1 -1,3 ; cokgen 1,-3 4,-3 1,-1 ; ok 2,0.8 2,-0.9 ; kesik 0,-3.5 0,3.6 ; cizgi -4.5,0 4.8,0 ; yazi -2,0.5 yansıma ; yazi 3.4,-0.4 4 birim aşağı
%% karsi | $(x,y)$ noktasının görüntüsü | Kural ; $x$ eksenine göre yansıma: $(x,-y)$ ; $y$ eksenine göre yansıma: $(-x,y)$ ; $y=x$ doğrusuna göre: $(y,x)$ ; Orijin etrafında 90°: $(-y,x)$ ; $(a,b)$ ötelemesi: $(x+a,\,y+b)$
Üç dönüşüm de uzunluğu ve açıyı korur; görüntü asıl şekille **eştir**. Yansımada yön (saat yönü sırası) tersine döner, ötelemede ve dönmede korunur.
** Yansıma, öteleme ve dönme uzaklığı korur.
@@ 9/matematik/t4/k2
## Hangi Koşul Yeter?
%% karsi | Asgari koşullar | Eşlik / Benzerlik ; Kenarlar: K.K.K. / üç kenar orantılı ; Kenar–açı–kenar: K.A.K. / iki kenar orantılı, aradaki açı eş ; Açı: A.K.A. / iki açı eş (A.A.)
%% cizim | Benzer üçgenler: oran 1/2 | cokgen 0,0 3,0 1,2 ; cokgen 4.5,0 10.5,0 6.5,4 ; yazi 1.5,-0.5 3 ; yazi 7.5,-0.5 6 ; aci 0,0 0.6 0 63 α ; aci 4.5,0 0.9 0 63 α
**K.K.A.** koşulu eşlik için yetmez: aynı iki kenar ve karşı açıyla iki farklı üçgen çizilebilir. Benzerlik oranı $k$ ise çevreler oranı $k$, alanlar oranı $k^2$'dir.
** Benzerlik oranı $k$ ise alan oranı $k^2$.
@@ 9/matematik/t4/k3
## Paralel Çizmek Yeterlidir
%% cizim | Tabana paralel doğru benzer üçgen oluşturur | cokgen 0,0 8,0 3,5 ; kalin 1.2,2 6,2 ; nokta 1.2,2 D ; nokta 6,2 E ; yazi 3.6,1.6 DE ∥ BC
%% cizim | Kelebek benzerliği | cizgi 0,0 6,4 ; cizgi 1.5,4 4,0 ; cizgi 0,0 4,0 ; cizgi 1.5,4 6,4 ; yazi 2,-0.45 taban ; yazi 3.8,4.45 paralel taban
Paralellik yöndeş ya da iç ters açıları eş yapar; iki açısı eş olan üçgenler benzerdir. Sık hata: $\frac{AD}{DB}$ oranını $\frac{DE}{BC}$'ye eşitlemek. Doğrusu $\frac{AD}{AB}=\frac{DE}{BC}$'dir; **bütün kenar** kullanılır.
** Temel benzerlikte $\frac{AD}{AB}=\frac{AE}{AC}=\frac{DE}{BC}$.
@@ 9/matematik/t4/k4
## Pisagor'u Alanla İspatlamak
%% cizim | 3–4–5 üçgeni ve kenarları üzerindeki kareler | dolu 0,0 4,0 0,3 ; cokgen 0,0 4,0 4,-4 0,-4 ; cokgen 0,0 0,3 -3,3 -3,0 ; cokgen 4,0 0,3 3,7 7,4 ; yazi 2,-2 16 ; yazi -1.5,1.5 9 ; yazi 3.5,3.5 25
%% cizim | Öklid: dik köşeden inen yükseklik | cokgen 0,0 13,0 4,6 ; kesik 4,6 4,0 ; dik 4,0 0 ; yazi 2,-0.7 p ; yazi 8.5,-0.7 k ; yazi 4.5,2.7 h ; yazi 1.3,3.4 c ; yazi 9.3,3.4 b
Yükseklik, üçgeni kendisine ve birbirine benzer iki üçgene ayırır. Benzerlikten $h^2=pk$, $c^2=p(p+k)$ ve $b^2=k(p+k)$ çıkar. Son iki eşitliği toplarsak $b^2+c^2=(p+k)^2=a^2$: **Pisagor teoremi Öklid'den ispatlanmış olur**.
** Öklid: $h^2=pk$; toplanınca Pisagor elde edilir.
@@ 9/matematik/t4/k5
## Gölgeyle Yükseklik Ölçmek
%% cizim | Aynı anda ölçülen iki gölge | cizgi 0,0 12,0 ; kalin 8,0 8,6 ; kalin 2,0 2,1.5 ; kesik 0,0 2,1.5 ; kesik 2,1.5 8,6 ; yazi 9.4,3 ağaç: ? ; yazi 2.9,0.6 1,5 m ; yazi 1,-0.6 2 m ; yazi 4.6,-1.3 toplam 8 m ; aci 0,0 1 0 37
Güneş ışınları paralel kabul edildiği için iki üçgen benzerdir: $\frac{1{,}5}{2}=\frac{h}{8}\Rightarrow h=6$ m. Çözmeden önce **karşılıklı kenarları** tabloya yazmak hatayı azaltır.
** Çevre modelinde önce benzer üçgenler belirlenir, sonra oran yazılır.
@@ 9/matematik/t5/k1
## Akış Şemasını Elle Çalıştırmak
%% akis | 1'den n'ye toplama | Başla > n oku; T = 0, i = 1 > i ≤ n mi? Değilse T yaz ve bitir > T = T + i > i = i + 1, soruya dön
$n=4$ için **iz tablosu**: $T$ sırasıyla $1,3,6,10$ olur. Formül $\frac{n(n+1)}2=10$ aynı sonucu verir. İz tablosu, sonsuz döngüyü de gösterir: $i$'yi artırmayı unutursak koşul hep doğru kalır.
%% karsi | Akış şeması sembolleri | Şekil ; Başla ve bitir: elips ; Veri girişi: paralelkenar ; İşlem: dikdörtgen ; Karar: eşkenar dörtgen
** İz tablosu algoritmanın her adımındaki değişkenleri gösterir.
@@ 9/matematik/t5/k2
## Doğruluk Tabloları Yan Yana
%% kare | p ∧ q yalnız ikisi de doğruyken doğrudur | sütun: q = 1, q = 0 ; satır: p = 1, p = 0 ; 1, 0 ; 0, 0
%% kare | p ∨ q yalnız ikisi de yanlışken yanlıştır | sütun: q = 1, q = 0 ; satır: p = 1, p = 0 ; 1, 1 ; 1, 0
%% karsi | Niceleyiciler | Okunuşu / Ne zaman yanlış? ; $\forall x$: her $x$ için / bir karşı örnek bulununca ; $\exists x$: en az bir $x$ için / hiçbir $x$ sağlamayınca
Programda "yaş ≥ 18 **ve** ehliyet var" iki koşulu da ister; "öğrenci **veya** öğretmen" için biri yeter.
** ∀ için bir karşı örnek, ∃ için bir örnek yeterlidir.
@@ 9/matematik/t5/k3
## Değili Alırken Niceleyici de Değişir
%% karsi | Değilleme | Önerme / Değili ; Her: $\forall x,\ x^2\ge x$ / $\exists x,\ x^2<x$ ; Bazı: $\exists x,\ x+1=0$ / $\forall x,\ x+1\neq0$
İlk önerme gerçek sayılarda yanlıştır: $x=0{,}5$ için $0{,}25<0{,}5$. Aynı önerme tam sayılarda doğrudur; yani **tanım kümesi** doğruluğu değiştirebilir.
%% akis | "Listede negatif var mı?" algoritması | bulundu = yanlış > Sıradaki sayıyı al > Negatifse bulundu = doğru > Liste bitene kadar yinele > Sonucu yaz
** "Her"in değili "en az biri … değil"dir.
@@ 9/matematik/t6/k1
## Kutu Grafiğini Okumak
%% dogru | 12 öğrencinin haftalık okuma süresi (saat): çeyrekler | 0..12 ; [1, 10] tüm veri ; [3, 7] orta %50 ; nokta 5 ortanca
**Nicel veri dağılımı** üç özellikle anlatılır: **merkez** (ortalama, ortanca), **yayılım** (açıklık, çeyrekler açıklığı, standart sapma) ve **şekil** (simetrik, sağa ya da sola çarpık). Yukarıda çeyrekler açıklığı $7-3=4$ saattir.
%% cubuk | Aynı ortalama (6), farklı yayılım: B grubunun puanları | 1. öğrenci=2 ; 2. öğrenci=4 ; 3. öğrenci=6 ; 4. öğrenci=8 ; 5. öğrenci=10
A grubu 5, 6, 6, 6, 7 almış olsaydı ortalama yine 6 olurdu; ama puanlar birbirine çok daha yakındır. Karar verirken yalnız ortalama yetmez. Uç değer varsa **ortanca** daha güvenilirdir.
** Dağılım; merkez, yayılım ve şekille betimlenir.
@@ 9/matematik/t6/k2
## Kesik Eksen Yanıltır
%% cubuk | Eksen 0'dan başlayınca gerçek fark | A markası=96 ; B markası=98
İki değer arasında yalnız yaklaşık %2 fark vardır. Eksen 95'ten başlatılırsa B, A'nın **üç katı** gibi görünür: $98-95=3$, $96-95=1$.
%% akis | Bir istatistiğe sorulacak sorular | Kim, neden topladı? > Kaç kişi, nasıl seçildi? > Hangi ortalama? > Eksen nereden başlıyor? > Neden–sonuç iddiası var mı?
** Eksen başlangıcı, örneklem ve kullanılan ortalama sorgulanır.
@@ 9/matematik/t7/k1
## Büyük Sayılar Yasası
%% grafik | Para atışında tura oranının değişimi (örnek veri) | veri (10,0.7) (20,0.6) (40,0.55) (80,0.46) (150,0.53) (250,0.48) (400,0.51) (600,0.495) (800,0.505) (1000,0.5) ; kesik y=0.5 ; x: 0..1000 ; y: 0.3..0.8 ; eksen atış sayısı , tura oranı ; gizle
Az sayıda atışta oran dalgalanır; atış arttıkça teorik değere yaklaşır. Bu, "arka arkaya 5 yazı geldi, sıra turada" demek **değildir**: para geçmişi hatırlamaz, her atışta olasılık yine $\frac12$'dir.
** Deney sayısı arttıkça gözlenen oran teorik olasılığa yaklaşma eğilimindedir.
@@ 9/matematik/t7/k2
## İki Zarın Örnek Uzayı
%% cubuk | İki zarın toplamını veren durum sayısı | 2=1 ; 3=2 ; 4=3 ; 5=4 ; 6=5 ; 7=6 ; 8=5 ; 9=4 ; 10=3 ; 11=2 ; 12=1
Toplam 11 değer vardır ama **eş olasılı değildirler**: 36 sıralı durumdan 6'sı 7 verir, $P(7)=\frac{6}{36}=\frac16$. Tümleyen kuralı uzun sayımı kısaltır: "en az biri 6" olasılığı $1-\frac{25}{36}=\frac{11}{36}$.
** $P(A')=1-P(A)$.
@@ 9/matematik/t8/k1
## Venn Şeması ile Sayma
%% venn | Kümelerde işlemler: A = {1, 2, 3, 4}, B = {3, 4, 5} | A: 1, 2 ; B: 5 ; ortak: 3, 4
$s(A\cup B)=s(A)+s(B)-s(A\cap B)=4+3-2=5$. Kesişim iki kez sayıldığı için bir kez çıkarılır. $A\setminus B=\{1,2\}$; $A\setminus B$ ile $B\setminus A$ genellikle farklıdır. $n$ elemanlı kümenin $2^n$ alt kümesi vardır.
** $s(A\cup B)=s(A)+s(B)-s(A\cap B)$.
@@ 9/matematik/t8/k2
## Basamak Değerini Açmak
%% karsi | 4372 sayısı | Basamak değeri ; 4 (binler): 4000 ; 3 (yüzler): 300 ; 7 (onlar): 70 ; 2 (birler): 2
İki basamaklı $ab=10a+b$ olduğundan $ab-ba=9(a-b)$, $ab+ba=11(a+b)$. Kesirleri karşılaştırırken payda eşitlemenin yanında 1'e uzaklık da kullanılabilir: $\frac{8}{9}>\frac{7}{8}$, çünkü eksikler $\frac19<\frac18$.
%% dogru | Rasyonel sayılar sayı doğrusunda | -2..2 ; nokta -1.5 −3/2 ; nokta 0.75 3/4 ; nokta 1.25 5/4
** $ab-ba=9(a-b)$, $ab+ba=11(a+b)$.
@@ 9/matematik/t8/k3
## Doğru ve Ters Orantının Grafiği
%% grafik | Doğru orantı y = 2x, ters orantı y = 12/x | y=2x ; kesik y=12/x ; x: 0.8..8 ; y: 0..15 ; nokta (2.449,4.9) kesişim
Doğru orantıda **bölüm**, ters orantıda **çarpım** sabittir. Ardışık yüzdeler toplanmaz: %20 zam sonra %20 indirim, $1{,}2\cdot0{,}8=0{,}96$, yani %4 **azalıştır**.
%% akis | %20 zam ve %20 indirim | 100 TL > ×1,20 > 120 TL > ×0,80 > 96 TL
** Ardışık yüzde değişimlerinde çarpanlar çarpılır.
@@ 9/matematik/t8/k4
## Yaş Farkı Değişmez
%% karsi | Baba 40, oğul 10 | Baba / Oğul ; 5 yıl önce: 35 / 5 ; Bugün: 40 / 10 ; $x$ yıl sonra: $40+x$ / $10+x$
Babanın yaşı oğlunun 3 katı ne zaman olur? $40+x=3(10+x)\Rightarrow x=5$. Denetim: 45 ve 15. Fark her zaman 30'dur; bu, sonucun hızlı denetimidir.
%% akis | Kesir problemi | Bütüne payda kadar "k" ver > Harcananı k ile yaz > Kalanı verilen sayıya eşitle > Bütünü bul
** İki kişinin yaş farkı sabittir.
@@ 9/matematik/t8/k5
## Üç Tabloda Aynı Mantık
%% karsi | Birim başına düşünmek | Birim / Temel bağıntı ; İşçi: 1 günde yapılan iş / $\frac1a+\frac1b=\frac1t$ ; Hareket: 1 saatte alınan yol / $x=vt$ ; Karışım: 1 gramdaki saf madde / $\%=\frac{\text{saf}}{\text{toplam}}$
%% grafik | Karşılaşma: 240 km'yi 70 ve 50 km/sa ile kapatmak | y=70x ; y=240-50x ; x: 0..4 ; y: 0..260 ; nokta (2,140) karşılaşma ; eksen saat , konum (km)
Karşılaşmada hızlar **toplanır**: $\frac{240}{120}=2$ saat. Aynı yönde yetişmede hızların **farkı** kullanılır.
** Ortalama hız = toplam yol ÷ toplam süre; hızların aritmetik ortalaması değildir.
@@ 9/matematik/t8/k6
## Çarpanlara Ayırma Yol Haritası
%% akis | Hangi yöntemi deneyeyim? | Ortak çarpan var mı? > İki terim: kareler farkı mı? > Üç terim: tam kare mi? > Değilse çarpım–toplam > Dört terim: gruplandır
%% cizim | a² − b² = (a − b)(a + b) | cokgen 0,0 5,0 5,3 3,3 3,5 0,5 ; kesik 3,3 5,3 5,5 3,5 3,3 ; kesik 0,3 3,3 ; yazi 4,4 b² çıkarıldı ; yazi 2.5,1.5 a(a − b) ; yazi 1.5,4 b(a − b)
Sadeleştirme yalnız **çarpanlar** arasında yapılır: $\frac{x+2}{2}$ ifadesindeki 2'ler sadeleşmez. $\frac{x^2-9}{x-3}=x+3$ yazarken $x\neq3$ koşulu korunur.
** Toplam durumundaki terimler sadeleştirilemez.
