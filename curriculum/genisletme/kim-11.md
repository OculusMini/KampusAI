@@ 11/kimya/u1/k1
## Diyagramı Okumak
%% grafik | Ekzotermik tepkimede potansiyel enerji | veri (0,60) (2,60) (3,75) (4,110) (5,75) (6,20) (8,20) ; kesik y=60 ; x: 0..8 ; y: 0..130 ; nokta (0.6,60) girenler ; nokta (4,110) aktifleşmiş kompleks ; nokta (6.6,20) ürünler ; eksen tepkime ilerleyişi , enerji (kJ)
Şekilde ileri aktivasyon enerjisi $110-60=50$ kJ, entalpi değişimi $\Delta H=20-60=-40$ kJ, geri aktivasyon enerjisi $110-20=90$ kJ'dür: $\Delta H=E_{a,i}-E_{a,g}$. Katalizör tepeyi alçaltır; girenlerin ve ürünlerin düzeyini, yani $\Delta H$'yi **değiştirmez**.
?? $E_{a,i}=80$ kJ ve $\Delta H=+30$ kJ ise geri aktivasyon enerjisi kaçtır?
!! $\Delta H=E_{a,i}-E_{a,g}$ eşitliğinden $30=80-E_{a,g}$, $E_{a,g}=50$ kJ. Endotermikte geri yöndeki engel daha düşüktür.
** $\Delta H=E_{a,ileri}-E_{a,geri}$; katalizör $\Delta H$'yi değiştirmez.
@@ 11/kimya/u1/k2
## Hess Yasasını Yol Gibi Düşünmek
%% akis | $C+O_2\to CO_2$ iki adımda | $C+\frac12O_2\to CO$: $-110$ kJ > $CO+\frac12O_2\to CO_2$: $-283$ kJ > Toplam: $-393$ kJ
Denklem ters çevrilirse $\Delta H$ işaret değiştirir, bir sayıyla çarpılırsa $\Delta H$ de çarpılır. Bağ enerjisiyle hesapta sıra **kırılan − oluşan**, oluşum entalpisinde ise **ürünler − girenler**dir; ikisini karıştırmak en yaygın işaret hatasıdır. Elementlerin kararlı hâlinin standart oluşum entalpisi sıfırdır.
?? $H_2+Cl_2\to2HCl$ için $\Delta H$'yi bul (H–H 436, Cl–Cl 242, H–Cl 431 kJ/mol).
!! Kırılan: $436+242=678$. Oluşan: $2\cdot431=862$. $\Delta H=678-862=-184$ kJ. İşaret eksi olduğundan tepkime ekzotermiktir.
** Bağ: kırılan − oluşan. Oluşum entalpisi: ürünler − girenler.
@@ 11/kimya/u1/k3
## Etkin Çarpışmanın İki Koşulu
%% agac | Çarpışma ürün verir mi? | Çarpışma ; Etkin: enerjisi en az $E_a$, yönelimi uygun ; Etkin değil: enerjisi yetersiz, yönelimi uygun değil
%% grafik | Derişim zamanla: hız eğimdir | y=1*exp(-0.35x) ; y=1-exp(-0.35x) ; x: 0..10 ; y: 0..1.1 ; nokta (2,0.497) giren ; nokta (4,0.753) ürün ; eksen süre (s) , derişim (M) ; gizle
Eğri başlangıçta diktir, sonra yatıklaşır: giren azaldıkça hız düşer. $2A\to3B$ için $-\dfrac12\dfrac{\Delta[A]}{\Delta t}=\dfrac13\dfrac{\Delta[B]}{\Delta t}$ yazılır; A'nın 2 mol azaldığı sürede B 3 mol artar.
?? $N_2+3H_2\to2NH_3$ tepkimesinde $H_2$ 0,6 M/s hızla harcanıyorsa $NH_3$ hangi hızla oluşur?
!! Katsayılar $3:2$. $0{,}6\cdot\dfrac23=0{,}4$ M/s.
** Hızlar katsayılarla orantılıdır; eğri dikleştikçe hız artar.
@@ 11/kimya/u1/k4
## Tepkime Derecesini Deneyden Bulmak
Hız bağıntısındaki üsler genel olarak **deneyle** bulunur; toplamları **tepkime derecesidir**.
%% karsi | Başlangıç hızları | [A] / [B] / Hız (M/s) ; 1. deney: 0,1 / 0,1 / 0,002 ; 2. deney: 0,2 / 0,1 / 0,004 ; 3. deney: 0,2 / 0,2 / 0,016
1→2: $[A]$ iki kat, hız iki kat: A'ya göre 1. derece. 2→3: $[B]$ iki kat, hız dört kat: B'ye göre 2. derece. $r=k[A][B]^2$, toplam derece 3'tür. $k=\dfrac{0{,}002}{0{,}1\cdot0{,}01}=2$ olur.

Mekanizmalı tepkimede hızı **yavaş basamak** belirler. $k$ yalnız sıcaklık, katalizör ve (heterojen tepkimede) temas yüzeyiyle değişir; derişimle değişmez.
?? $r=k[X]^2[Y]$ olan gaz tepkimesinde kabın hacmi yarıya indirilirse hız kaç katına çıkar?
!! Bütün derişimler 2 katına çıkar: $2^2\cdot2=8$ kat.
** Derece, hız bağıntısındaki üslerin toplamıdır ve deneyle bulunur.
@@ 11/kimya/u1/k5
## Isıdan Entalpiye
%% akis | Kalorimetre hesabı | Ölç: $m$, $c$, $\Delta T$ > Suyun ısısı: $Q=mc\Delta T$ > İşaret: tepkime için $-Q$ > Mole böl: $\Delta H=-Q/n$
50 g çözelti 6 °C ısınırsa $Q=50\cdot4{,}18\cdot6=1254$ J alınır. Bunu 0,025 mol tepkime verdiyse $\Delta H\approx-50$ kJ/mol olur. Ölçümde ısı kaybı varsa bulunan değer mutlak değerce **küçük** çıkar; bu yüzden yalıtımlı kap ve kapak kullanılır.
** Suyun aldığı ısı, tepkimenin verdiği ısının zıt işaretlisidir.
@@ 11/kimya/u2/k1
## Dengeye Yaklaşma
%% grafik | $H_2+I_2\rightleftharpoons2HI$: derişimler sabitlenir | y=0.2+0.8exp(-0.6x) ; y=1.6-1.6exp(-0.6x) ; dikey 7 ; x: 0..12 ; y: 0..1.8 ; nokta (10,0.202) H₂ ; nokta (10,1.596) HI ; eksen süre , derişim (M) ; gizle
Kesikli çizgiden sonra derişimler **sabittir ama eşit değildir**; ileri ve geri hızlar eşittir. $K_c=\dfrac{1{,}6^2}{0{,}2\cdot0{,}2}=64$. $Q<K$ ise tepkime ürünler yönüne, $Q>K$ ise girenler yönüne ilerler.
%% dogru | Q ile K karşılaştırması (K = 64) | 0..100 ; nokta 20 Q < K: ileri ; nokta 64 denge ; nokta 95 geri
Katı ve saf sıvılar denge bağıntısına yazılmaz. Gazlarda $K_p=K_c(RT)^{\Delta n}$'dir.
** Dengede hızlar eşit, derişimler sabittir.
@@ 11/kimya/u2/k2
## Etkiyi Tabloyla Yorumlamak
%% karsi | $N_2+3H_2\rightleftharpoons2NH_3$, $\Delta H<0$ | Denge yönü / $K$ ; $H_2$ eklemek: ürünlere / değişmez ; Hacmi küçültmek: az mollü tarafa (ürünlere) / değişmez ; Sıcaklığı artırmak: girenlere / azalır ; Katalizör: kaymaz / değişmez
$K$'yi yalnız **sıcaklık** değiştirir. Eklenen maddenin etkisi azalır ama tamamen yok olmaz: $H_2$ eklenince yeni dengede $[H_2]$ ilk değerinden yine yüksektir. Sabit hacimde soy gaz eklemek dengeyi kaydırmaz.
?? $CaCO_3(k)\rightleftharpoons CaO(k)+CO_2(g)$ dengesine aynı sıcaklıkta biraz daha $CaCO_3$ eklenirse ne olur?
!! Denge kaymaz. Katının derişimi sabittir; $K_p=P_{CO_2}$ olduğundan $CO_2$ basıncı aynı kalır.
** Denge sabitini yalnız sıcaklık değiştirir.
@@ 11/kimya/u2/k3
## Asit ve Baz Tanımları
%% karsi | Üç bakış | Asit / Baz ; Arrhenius: suda $H^+$ verir / suda $OH^-$ verir ; Brønsted–Lowry: proton ($H^+$) verir / proton alır ; Lewis: elektron çifti alır / elektron çifti verir
$NH_3$ yapısında OH taşımadığı hâlde suda $NH_3+H_2O\rightleftharpoons NH_4^++OH^-$ tepkimesiyle bazdır; bunu Brønsted–Lowry tanımı açıklar.
## Eşlenik Asit–Baz Çifti
Aralarında **tek bir proton** farkı olan türler eşlenik çifttir: $NH_4^+/NH_3$, $H_2O/OH^-$. Asit protonunu verince eşlenik bazına dönüşür. Asit ne kadar kuvvetliyse eşlenik bazı o kadar zayıftır. $H_2O$ ve $HCO_3^-$ hem alıp hem verebildiği için **amfoterdir** (amfiprotik).
## pH Cetvelinde Yer
%% hazir | pH cetveli | pH cetveli
25 °C'de $pH+pOH=14$. $[H^+]$ on kat artarsa pH 1 birim **düşer**: pH 3 olan çözelti pH 5 olandan 100 kat daha asidiktir. Sıcaklık değişirse $K_{su}$ değişir; nötr suyun pH'ı 7'den farklı olabilir ama yine $[H^+]=[OH^-]$'dir.
?? $HSO_4^-$ iyonunun eşlenik asidini ve eşlenik bazını yaz.
!! Proton alırsa eşlenik asidi $H_2SO_4$, proton verirse eşlenik bazı $SO_4^{2-}$ olur.
** Eşlenik çift bir proton farkıyla ayrılır; kuvvetli asidin eşlenik bazı zayıftır.
@@ 11/kimya/u2/k4
## Ka ve Kb ile Kuvvet
$HA\rightleftharpoons H^++A^-$ için $K_a=\dfrac{[H^+][A^-]}{[HA]}$. $K_a$ büyüdükçe asit kuvvetlenir. Eşlenik çiftte $K_a\cdot K_b=K_{su}$'dur.
%% cubuk | 0,1 M çözeltide iyonlaşma yüzdesi | HCl=100 ; HF=8 ; CH₃COOH=1.3
**Kuvvet** ile **derişim** farklıdır: 0,001 M HCl kuvvetli ama seyreltiktir; 5 M asetik asit zayıf ama derişiktir. Zayıf asitte yaklaşık $[H^+]\approx\sqrt{K_a\cdot C}$ alınabilir (iyonlaşma %5'ten küçükse).
## Titrasyon Eğrisi
%% grafik | 0,1 M 50 mL HCl'nin 0,1 M NaOH ile titrasyonu | veri (0,1) (10,1.18) (20,1.37) (30,1.6) (40,1.95) (45,2.28) (49,3) (49.9,4) (50,7) (50.1,10) (51,11) (55,11.68) (60,11.96) (70,12.22) (80,12.36) ; dikey 50 ; x: 0..80 ; y: 0..14 ; nokta (50,7) eşdeğerlik ; eksen NaOH (mL) , pH
Eşdeğerlikte $n_{H^+}=n_{OH^-}$'dir: $M_AV_AT_A=M_BV_BT_B$. Kuvvetli asit–kuvvetli bazda pH 7, zayıf asit–kuvvetli bazda 7'den büyük olur; indikatör bu sıçrama bölgesine göre seçilir.
?? $K_a=10^{-5}$ olan 0,1 M zayıf asidin pH'ı yaklaşık kaçtır?
!! $[H^+]\approx\sqrt{10^{-5}\cdot10^{-1}}=10^{-3}$ M, pH $\approx3$. İyonlaşma %1 olduğu için yaklaşım uygundur.
** $K_a$ kuvveti, molarite derişimi anlatır.
** Eşdeğerlik noktası her zaman pH 7 değildir.
@@ 11/kimya/u2/k5
## Çökelir mi?
%% akis | Çökelme kararı | Karıştır: yeni derişimleri bul > Hesapla: iyon çarpımı $Q$ > Karşılaştır: $Q$ ile $K_{çç}$ > Karar: $Q>K_{çç}$ ise çöker
$AgCl$ için $K_{çç}=s^2$, $PbCl_2$ için $K_{çç}=s(2s)^2=4s^3$'tür. **Ortak iyon** çözünürlüğü azaltır ama $K_{çç}$'yi değiştirmez: $AgCl$ saf suda $1{,}3\cdot10^{-5}$ M çözünürken 0,1 M $NaCl$'de yaklaşık $1{,}8\cdot10^{-9}$ M çözünür. Karıştırmada hacim arttığı için derişimleri önce seyreltmeyi unutma.
?? $K_{çç}=4\cdot10^{-12}$ olan $X(OH)_2$'nin saf sudaki çözünürlüğü kaç M'dir?
!! $4s^3=4\cdot10^{-12}$, $s=10^{-4}$ M.
** Ortak iyon çözünürlüğü düşürür, $K_{çç}$ aynı kalır.
@@ 11/kimya/u2/ek164-011
## Tamponun Çalışması
%% karsi | $CH_3COOH/CH_3COONa$ tamponu | Eklenen / Tüketen tür ; Az asit: $H^+$ / $CH_3COO^-$ ; Az baz: $OH^-$ / $CH_3COOH$
$pH=pK_a+\log\dfrac{[A^-]}{[HA]}$. Oran 1 iken $pH=pK_a$ ve tampon en etkilidir. Seyreltme oranı değiştirmediği için pH neredeyse aynı kalır; fakat mol sayısı az olduğunda **kapasite** düşer. Kandaki $HCO_3^-/H_2CO_3$ sistemi pH'ı 7,35–7,45 aralığında tutar.
?? $pK_a=4{,}7$ olan asitte $[A^-]=0{,}2$ M, $[HA]=0{,}02$ M ise pH kaçtır?
!! Oran 10, $\log10=1$; $pH=4{,}7+1=5{,}7$.
** Tamponun pH'ını oran, kapasitesini mol miktarı belirler.
@@ 11/kimya/u3/k1
## Yeşil Hidrojenin Yolu
%% akis | Yeşil hidrojen | Güneş ve rüzgâr: elektrik > Elektroliz: $2H_2O\to2H_2+O_2$ > Depolama: basınç ya da sıvılaştırma > Yakıt pili: elektrik ve su
%% karsi | Hidrojenin kaynağı | Hammadde / Karbon salımı ; Gri: doğal gaz / yüksek ; Mavi: doğal gaz + karbon tutma / azaltılmış ; Yeşil: su + yenilenebilir elektrik / çok düşük
Hidrojen bir enerji **kaynağı** değil, enerji **taşıyıcısıdır**; üretmek için harcanan enerji yakıldığında tümüyle geri alınamaz. Yaygınlaşmasının önündeki engeller maliyet, depolama ve verimdir.
## Nano Ölçek Neden Farklı?
$1\text{ nm}=10^{-9}\text{ m}$'dir. Tanecik küçüldükçe **yüzey alanı/hacim** oranı artar: kenarı 1 cm olan küp 1 mm'lik küplere bölünürse toplam yüzey 6 cm²'den 60 cm²'ye çıkar. Bu yüzden nano katalizörler daha etkindir; altın nano tanecikler kırmızı görünebilir.
** Yeşil hidrojen, yenilenebilir elektrikle suyun elektrolizinden elde edilir.
@@ 11/kimya/u3/k2
## Mikroplastiğin Yolculuğu
%% akis | Kaynaktan besine | Kaynak: lastik, tekstil lifi, ambalaj > Parçalanma: güneş ve sürtünme > Su: nehir ve deniz > Canlı: plankton, balık > İnsan: besin ve su
%% dogru | Boyut ölçeği (mm): 5 mm altı mikroplastik | 0..8 ; (0, 5) mikroplastik ; (5, 8] büyük parça
Mikroplastikler 5 mm'den küçük, nanoplastikler (yaygın kullanımla) 1 µm'den küçük parçalardır. Birincil olanlar küçük üretilir, ikincil olanlar parçalanmayla oluşur. İnsan sağlığına etkileri hâlâ araştırılıyor; "kesin zararsız" ya da "kesin şu hastalığı yapar" demek için kanıt yeterli değildir. En etkili önlem **kaynağında azaltmaktır**.
** Birincil mikroplastik üretimde, ikincil parçalanmayla oluşur.
@@ 11/kimya/u4/k1
## Yasaları Grafikle Ayırmak
%% grafik | Boyle: sabit sıcaklıkta P = 12 / V | y=12/x ; x: 1..12 ; y: 0..12 ; nokta (2,6) (2 L, 6 atm) ; nokta (6,2) (6 L, 2 atm) ; eksen V (L) , P (atm)
%% hazir | Gaz yasaları | Gaz yasaları
$V$–$T$ ve $P$–$T$ doğruları orijinden yalnız **kelvinle** geçer. 27 °C'den 54 °C'ye ısınan gazın hacmi iki katına çıkmaz: $\dfrac{327}{300}=1{,}09$ kat olur. $PV=nRT$'de $R=0{,}082$ alınıyorsa basınç atm, hacim L, sıcaklık K yazılır.
** Gaz hesaplarında sıcaklık kelvine çevrilir.
@@ 11/kimya/u4/k2
## Sıcaklık Arttıkça Hız Dağılımı
%% grafik | Aynı gazın iki sıcaklıktaki hız dağılımı | y=2.6x^2*exp(-1.1x^2) ; y=0.92x^2*exp(-0.55x^2) ; x: 0..4 ; y: 0..1 ; nokta (0.95,0.87) düşük T ; nokta (1.9,0.456) yüksek T ; eksen hız , molekül oranı ; gizle
Sıcaklık arttığında eğri sağa kayar ve yayvanlaşır; altındaki alan değişmez. Graham yasası: $\dfrac{v_1}{v_2}=\sqrt{\dfrac{M_2}{M_1}}$. $H_2$ (2) ile $O_2$ (32) için oran 4'tür.

Gerçek gaz, **düşük basınç ve yüksek sıcaklıkta** ideale yaklaşır; çünkü tanecikler uzaklaşır ve çekim önemsizleşir. Kısmi basınç mol kesriyle bulunur: $P_A=X_A\cdot P_T$.
** Düşük basınç + yüksek sıcaklık = ideale yakın davranış.
@@ 11/kimya/u4/k3
## Donma Noktası Neden Düşer?
%% cubuk | 1 molal çözeltide donma noktası alçalması (°C) | Şeker (1 tanecik)=1.86 ; NaCl (2 iyon)=3.72 ; CaCl₂ (3 iyon)=5.58
Koligatif özellik maddenin türüne değil, **tanecik sayısına** bağlıdır: $\Delta T_d=K_d\cdot m\cdot i$. Bu yüzden aynı molalitede $CaCl_2$ yolda buz çözmede şekerden daha etkilidir. Molarite sıcaklıkla değişir (hacim değişir), **molalite değişmez** (kütleye bağlıdır).
?? 1 kg suda 0,5 mol $CaCl_2$ çözülürse çözelti kaç °C'de donmaya başlar ($K_d=1{,}86$)?
!! $i=3$. $\Delta T=1{,}86\cdot0{,}5\cdot3=2{,}79$. Donma yaklaşık $-2{,}79$ °C'de başlar.
** $\Delta T=K\cdot m\cdot i$; belirleyici olan tanecik sayısıdır.
