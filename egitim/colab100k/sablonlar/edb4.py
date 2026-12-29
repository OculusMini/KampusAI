"""Uzman sistemi (edb) — Beceri temelli paragraf (okuma) soruları. Paragraflar özgündür (telifsiz).

Her tema: anlatım biçimi, ana düşünce (yalnızca açıklama/tartışma) ve aynı konuyu işleyen destek cümleleri.
Sorular cümle bankasından birleştirilir; doğru cevap yapıdan bellidir (kodla belirlenir).
"""
from cekirdek import Soru
from kayit import Kayit
from .ortak import kontrol

KAYIT = Kayit("edebiyat", "EDB")
K = KAYIT

# (anlatım biçimi, ana düşünce ya da konu, [destek cümleleri])
TEMA = [
    ("açıklama", "Düzenli okuma alışkanlığı kişinin söz varlığını zenginleştirir.", [
        "Kitap okuyan biri her gün yeni sözcüklerle karşılaşır.", "Bu sözcükler zamanla kişinin konuşmasına ve yazısına da yansır.",
        "Farklı türlerde eserler okumak, aynı kavramın değişik anlatımlarını tanımayı sağlar.", "Okuma sırasında bağlamdan anlam çıkarma becerisi de gelişir.",
        "Bu yüzden okuma alışkanlığı kazanmış öğrenciler kendilerini daha rahat ifade eder."]),
    ("açıklama", "Uyku, öğrenilen bilgilerin kalıcı hâle gelmesinde önemli bir rol oynar.", [
        "Gün içinde edinilen bilgiler uyku sırasında yeniden düzenlenir.", "Yeterince uyumayan öğrenciler çalıştıkları konuları daha çabuk unutur.",
        "Sınavdan önceki gece uykusuz kalmak bu yüzden verimi düşürür.", "Düzenli uyku saatleri dikkatin gün boyu korunmasına da yardım eder.",
        "Uzmanlar gençlerin her gece yedi ile dokuz saat arasında uyumasını önerir."]),
    ("tartışma", "Ödevin amacı öğrenciyi yormak değil, öğrendiğini pekiştirmesini sağlamaktır.", [
        "Bazıları ödevin gereksiz bir yük olduğunu düşünür.", "Oysa derste anlatılan konu, ancak tekrar edildiğinde kalıcı olur.",
        "Kısa ve amaca uygun ödevler öğrencinin eksiklerini fark etmesini sağlar.", "Çok uzun ödevler ise isteği azaltıp ters etki yaratabilir.",
        "Önemli olan ödevin miktarı değil, öğrenciye ne kazandırdığıdır."]),
    ("açıklama", "Ormanlar, yalnızca ağaçlardan oluşan alanlar değil, karmaşık birer yaşam alanıdır.", [
        "Bir ormanda binlerce böcek, kuş ve memeli türü bir arada yaşar.", "Toprağın altındaki mantarlar ağaçların kökleriyle besin alışverişi yapar.",
        "Ağaçlar havadaki karbondioksidi tutarak iklimin dengelenmesine katkı sağlar.", "Ormanlar yağmur sularını tutarak sel ve erozyonu da azaltır.",
        "Bu nedenle bir ormanın yok olması pek çok canlının yaşamını etkiler."]),
    ("tartışma", "Teknoloji, doğru kullanıldığında öğrenmeyi kolaylaştıran bir araçtır.", [
        "Kimileri ekran başında geçen zamanın yalnızca zarar verdiğini savunur.", "Oysa bir konuyu canlandırma ya da videoyla izlemek anlamayı hızlandırabilir.",
        "Çevrim içi sözlükler ve ansiklopediler bilgiye ulaşmayı kolaylaştırır.", "Sorun teknolojinin kendisi değil, amaçsızca harcanan saatlerdir.",
        "Süreyi sınırlayan ve hedefini bilen öğrenci teknolojiden en iyi biçimde yararlanır."]),
    ("açıklama", "Halk türküleri, yöre insanının yaşayışını ve duygularını yansıtır.", [
        "Türkülerde gurbet, sevda ve ayrılık gibi konular sıkça işlenir.", "Her yörenin türküsünde o yerin ağzı ve söyleyiş özellikleri duyulur.",
        "Türküler kuşaktan kuşağa sözlü olarak aktarılmıştır.", "Bu yüzden pek çoğunun ilk söyleyeni bilinmez.",
        "Bir türküyü dinlemek, o yörenin geçmişine kısa bir yolculuk yapmak gibidir."]),
    ("açıklama", "Su, yeryüzünde sürekli bir döngü içinde yer değiştirir.", [
        "Güneşin ısıttığı denizlerden ve göllerden su buharlaşır.", "Yükselen su buharı soğuyarak bulutları oluşturur.",
        "Bulutlardaki su damlacıkları yağmur ya da kar olarak yere düşer.", "Yere düşen suyun bir kısmı akarsularla yeniden denize ulaşır.",
        "Bir kısmı ise toprağa sızarak yer altı sularını besler."]),
    ("tartışma", "Başarı yalnızca yetenekle değil, sabırla ve emekle kazanılır.", [
        "Pek çok kişi başarılı insanların doğuştan şanslı olduğunu düşünür.", "Ancak bu insanların hayatına bakıldığında yılların emeği görülür.",
        "Yetenek bir başlangıç noktasıdır ama tek başına yetmez.", "Düzenli çalışmayan yetenekli biri zamanla geride kalabilir.",
        "Hedefine her gün biraz daha yaklaşan kişi sonunda amacına ulaşır."]),
    ("açıklama", "Atasözleri, bir toplumun uzun deneyimlerinden süzülmüş öğütlerdir.", [
        "Atasözlerinin çoğu kısa ve akılda kalıcı bir yapıdadır.", "Bu sözler genellikle mecaz anlamla kullanılır.",
        "Söyleyeni belli olmayan atasözleri halkın ortak malı sayılır.", "Bir atasözü, uzun bir açıklamayı tek cümlede özetleyebilir.",
        "Bu yüzden atasözleri konuşmaya hem güç hem de renk katar."]),
    ("açıklama", "Düzenli egzersiz, beden kadar zihin sağlığını da destekler.", [
        "Yürüyüş ve koşu gibi etkinlikler kalbi güçlendirir.", "Egzersiz sırasında salgılanan bazı maddeler kişinin ruh hâlini iyileştirir.",
        "Hareket eden öğrencinin dikkat süresi de uzar.", "Günde yarım saatlik bir yürüyüş bile fark yaratabilir.",
        "Bu nedenle ders çalışırken kısa hareket araları vermek yararlıdır."]),
    ("tartışma", "Sosyal medyada okunan her bilgiye hemen inanmamak gerekir.", [
        "İnternette paylaşılan haberlerin bir kısmı doğrulanmamış bilgiler içerir.", "Bazı gönderiler yalnızca dikkat çekmek için abartılarak yazılır.",
        "Bir bilginin kaynağını sorgulamak, yanlışa kapılmayı önler.", "Aynı haberi birkaç güvenilir kaynaktan kontrol etmek iyi bir alışkanlıktır.",
        "Bilinçli bir okur, paylaşmadan önce okuduğunu tartar."]),
    ("açıklama", "Kütüphaneler yalnızca kitap ödünç alınan yerler değildir.", [
        "Pek çok kütüphanede söyleşiler ve atölyeler düzenlenir.", "Sessiz çalışma salonları öğrencilere verimli bir ortam sunar.",
        "Dijital arşivler sayesinde eski gazetelere ve dergilere ulaşılabilir.", "Bazı kütüphaneler çocuklar için masal saatleri de hazırlar.",
        "Böylece kütüphaneler, toplumun kültür yaşamında önemli bir buluşma yeri olur."]),
    ("betimleme", "Sabahın erken saatlerinde bir balıkçı kasabası", [
        "Limandaki tekneler hafif dalgalarla ağır ağır sallanıyordu.", "Martılar, ağlarını toplayan balıkçıların başında çığlık çığlığa dönüyordu.",
        "Ahşap iskeleden yosun ve tuz kokusu yükseliyordu.", "Kıyıdaki kahvenin camlarına sabah güneşi turuncu bir ışık vuruyordu.",
        "Uzakta, sisin içinden adanın silueti belli belirsiz görünüyordu."]),
    ("betimleme", "Kış akşamı eski bir köy evi", [
        "Ocakta yanan odunlar odaya titrek bir ışık saçıyordu.", "Duvardaki eski saatin tıkırtısı sessizliği bölüyordu.",
        "Pencerenin dışında kar, avluyu bembeyaz bir örtüyle kaplamıştı.", "Sedirin üzerindeki yün yorganlar odaya sıcak bir hava veriyordu.",
        "Bakır tencereden yükselen çorba kokusu bütün evi sarmıştı."]),
    ("betimleme", "Kalabalık bir pazar yeri", [
        "Tezgâhlarda kırmızı domatesler ve parlak biberler yığın yığın duruyordu.", "Satıcılar birbirinin sesini bastırmak ister gibi bağırıyordu.",
        "Taze nane ve maydanoz kokusu havaya karışmıştı.", "Rengârenk şemsiyeler tezgâhları öğle güneşinden koruyordu.",
        "Ellerinde file çantalarla dolaşan insanlar dar yollarda zorlukla ilerliyordu."]),
    ("öyküleme", "Bir öğrencinin ilk sınav sabahı", [
        "Elif sabah erkenden uyandı ve notlarına son bir kez göz attı.", "Kahvaltısını yaptıktan sonra annesiyle vedalaşıp evden çıktı.",
        "Okul kapısına vardığında arkadaşlarının da en az kendisi kadar heyecanlı olduğunu gördü.", "Sınıfa girip sırasına oturdu ve derin bir nefes aldı.",
        "Kâğıtlar dağıtıldığında ilk soruyu okuyunca yüzünde bir gülümseme belirdi."]),
    ("öyküleme", "Kaybolan kedinin bulunması", [
        "Mert okuldan döndüğünde kedisi Pamuk'un evde olmadığını fark etti.", "Bütün sokağı dolaşıp komşulara Pamuk'u görüp görmediklerini sordu.",
        "Akşam olunca umudunu kaybetmek üzereydi.", "Tam o sırada bahçedeki eski kulübeden ince bir miyavlama duydu.",
        "Kapıyı açtığında Pamuk'un yeni doğmuş üç yavrusuyla birlikte uyuduğunu gördü."]),
    ("öyküleme", "Dedenin bahçesine dikilen fidan", [
        "Dedem bir bahar sabahı elinde küçük bir ceviz fidanıyla bahçeye çıktı.", "Birlikte bahçenin köşesinde derin bir çukur kazdık.",
        "Fidanı dikip etrafındaki toprağı özenle bastırdık.", "O yaz her akşam fidanı sulamak benim görevim oldu.",
        "Yıllar sonra o fidan, gölgesinde oturduğumuz koca bir ağaca dönüştü."]),
    ("açıklama", "Deprem kuşağında yaşayan toplumlar afetlere hazırlıklı olmalıdır.", [
        "Binaların depreme dayanıklı yapılması can kayıplarını büyük ölçüde azaltır.", "Her evde su, yiyecek ve ilk yardım malzemesi içeren bir çanta bulunmalıdır.",
        "Aile bireyleri deprem sonrasında buluşacakları yeri önceden belirlemelidir.", "Okullarda yapılan tatbikatlar doğru davranışları alışkanlık hâline getirir.",
        "Bilinçli bir toplum, afetin yaralarını daha kısa sürede sarar."]),
    ("tartışma", "Bir dili iyi öğrenmenin yolu onu günlük hayatta kullanmaktır.", [
        "Bazı öğrenciler yalnızca dil bilgisi kurallarını ezberleyerek dil öğrenilebileceğini sanır.", "Ancak kuralları bilen biri konuşmakta zorlanabilir.",
        "Dizi izlemek, şarkı dinlemek ve o dilde yazışmak kulağı ve dili alıştırır.", "Hata yapmaktan korkmadan konuşmak öğrenmeyi hızlandırır.",
        "Kurallar bir temel sağlar ama asıl öğrenme kullanırken gerçekleşir."]),
    ("açıklama", "Arılar, bitkilerin çoğalmasında hayati bir görev üstlenir.", [
        "Arılar çiçekten çiçeğe konarken polenleri taşır.", "Bu taşıma sayesinde pek çok meyve ve sebze ürün verebilir.",
        "Arı sayısındaki azalma tarım ürünlerini doğrudan etkiler.", "Tarım ilaçlarının bilinçsiz kullanımı arıların ölümüne yol açabilir.",
        "Bu yüzden arıları korumak, besin güvenliğimizi korumak demektir."]),
    ("açıklama", "Gazete okumak, kişinin dünyaya bakışını genişletir.", [
        "Gazeteler gündemdeki olayları farklı yönleriyle ele alır.", "Köşe yazıları aynı konuya ilişkin değişik görüşleri tanıtır.",
        "Ekonomi, bilim ve sanat sayfaları okuru farklı alanlarla tanıştırır.", "Düzenli gazete okuyan biri tartışmalara daha donanımlı katılır.",
        "Bu alışkanlık eleştirel düşünme becerisini de güçlendirir."]),
    ("tartışma", "Okul bahçelerinde daha fazla yeşil alan bulunmalıdır.", [
        "Pek çok okul bahçesi tamamen betonla kaplıdır.", "Ağaçlık alanlar öğrencilerin teneffüste dinlenmesini kolaylaştırır.",
        "Bitki yetiştirmek öğrencilere sorumluluk bilinci kazandırır.", "Yeşil alanlar yaz aylarında bahçenin aşırı ısınmasını da önler.",
        "Bu nedenle okul bahçeleri yeniden düzenlenirken doğaya yer açılmalıdır."]),
    ("açıklama", "Mektup, iletişim araçları değişse de önemini koruyan bir türdür.", [
        "Eskiden uzaktaki yakınlarla haberleşmenin en yaygın yolu mektuptu.", "Mektup yazan kişi duygularını düşünerek ve özenle dile getirir.",
        "Edebiyatımızda pek çok yazarın mektupları kitap olarak yayımlanmıştır.", "Bu mektuplar yazarların iç dünyasını ve dönemini tanımamızı sağlar.",
        "Kısa mesajların çağında bile el yazısıyla bir mektup almak insanı mutlu eder."]),
    ("betimleme", "Sonbaharda bir park", [
        "Yollar sarı ve kızıl yapraklarla kaplanmıştı.", "Rüzgâr estikçe dallardan kopan yapraklar havada süzülüyordu.",
        "Bankların üzerinde kuru yaprak hışırtısı eksik olmuyordu.", "Havuzun durgun suyunda bulutların gölgesi yavaşça kayıyordu.",
        "Yaşlı bir adam, paltosuna sarınmış, güvercinlere ekmek atıyordu."]),
    ("öyküleme", "Yağmurda kalan yolcular", [
        "Otobüs köy yolunda ilerlerken gökyüzü birden karardı.", "Kısa süre sonra bardaktan boşanırcasına yağmur başladı.",
        "Şoför, yol çamurlanınca otobüsü küçük bir kahvenin önünde durdurdu.", "Yolcular kahveye sığınıp sobanın başında ısınmaya çalıştı.",
        "Yağmur dindiğinde herkes yeni tanıştığı insanlarla vedalaşarak yola koyuldu."]),
    ("açıklama", "Geri dönüşüm, doğal kaynakların korunmasına katkı sağlar.", [
        "Kâğıdın geri dönüştürülmesi daha az ağaç kesilmesi anlamına gelir.", "Cam ve metal defalarca eritilip yeniden kullanılabilir.",
        "Atıkların ayrı toplanması geri dönüşüm sürecini kolaylaştırır.", "Geri dönüştürülen her şişe, çöp alanlarındaki yükü biraz daha azaltır.",
        "Bu yüzden atıklarımızı ayırmak küçük ama değerli bir adımdır."]),
    ("tartışma", "Sınav başarısı, bir öğrenciyi tanımak için tek ölçüt olmamalıdır.", [
        "Sınavlar belirli bir zamanda belirli bilgileri ölçer.", "Oysa bir öğrencinin merakı, yaratıcılığı ve çalışkanlığı tek bir sınavda görünmez.",
        "Sınav günü yaşanan bir aksilik sonucu bütünüyle değiştirebilir.", "Projeler, sunumlar ve gözlemler de öğrenciyi tanımanın yollarıdır.",
        "Değerlendirme ne kadar çeşitli olursa öğrenciye o kadar adil davranılmış olur."]),
    ("açıklama", "Mevsimlerin oluşmasının temel nedeni Dünya'nın eksen eğikliğidir.", [
        "Dünya Güneş'in çevresinde dolanırken ekseni hep aynı yöne eğik durur.", "Bu yüzden yıl boyunca güneş ışınlarının yere düşme açısı değişir.",
        "Işınların dik geldiği dönemlerde hava daha sıcak olur.", "Işınların eğik geldiği dönemlerde ise sıcaklık düşer.",
        "Eksen eğikliği olmasaydı mevsimler belirgin biçimde yaşanmazdı."]),
    ("öyküleme", "Bir şairin ilk şiirinin yayımlanması", [
        "Genç şair yazdığı şiiri günlerce defterinde sakladı.", "Sonunda cesaretini toplayıp şiiri bir dergiye gönderdi.",
        "Haftalar geçti ama dergiden hiçbir ses çıkmadı.", "Bir sabah sahaftan aldığı dergiyi karıştırırken kendi adını gördü.",
        "O gün şiirini ilk kez başkalarının da okuyacağını düşünerek uzun uzun yürüdü."]),
    ("açıklama", "Tiyatro, seyirciyle sahnedeki oyuncular arasında canlı bir bağ kurar.", [
        "Sinemadan farklı olarak tiyatroda her gösteri yeniden ve canlı oynanır.", "Oyuncular seyircinin tepkisini anında hisseder.",
        "Aynı oyun her akşam küçük farklarla sahnelenebilir.", "Işık, ses ve dekor seyirciyi oyunun dünyasına taşır.",
        "Bu canlılık tiyatroyu yüzyıllardır vazgeçilmez kılmıştır."]),
    ("tartışma", "Çocuklara küçük yaşta sorumluluk vermek gelişimlerini destekler.", [
        "Bazı aileler çocuklarını her işten korumayı sevgi göstergesi sayar.", "Oysa odasını toplayan bir çocuk düzenli olmayı erken öğrenir.",
        "Bir bitkiyi sulamak ya da bir hayvana bakmak çocuğa güven duygusu verir.", "Yaşına uygun görevler çocuğun kendine güvenini artırır.",
        "Sorumluluk almayı öğrenen çocuk ileride sorunlarla daha kolay baş eder."]),
]
BICIMLER = ["açıklama", "tartışma", "betimleme", "öyküleme", "karşılaştırma"]
BICIM_ACIK = {"açıklama": "bir konuyu bilgi vererek anlatma", "tartışma": "bir düşünceyi karşıt görüşleri çürüterek savunma",
              "betimleme": "bir yeri ya da varlığı gözle görülür biçimde, ayrıntılarla resmetme",
              "öyküleme": "olayları zaman içinde birbirini izleyen bir akışla anlatma"}
DUSUNCELI = [i for i, t in enumerate(TEMA) if t[0] in ("açıklama", "tartışma")]


def _paragraf(r, i, n=4, ana_yer=None):
    bicim, ana, destek = TEMA[i]
    zorunlu = [0, 1] if bicim == "tartışma" else []                 # karşıt görüş + çürütme her zaman yer alır
    kalan = [j for j in range(len(destek)) if j not in zorunlu]
    sec = sorted(zorunlu + r.sample(kalan, n - len(zorunlu)))         # cümle sırası korunur (öyküleme zamandizinsel)
    cumleler = [destek[j] for j in sec]
    if bicim in ("açıklama", "tartışma"):
        yer = ana_yer if ana_yer is not None else r.choice([0, n])
        cumleler.insert(yer, ana)
    return cumleler


def _yaz(cumleler):
    return " ".join(cumleler)


def _baska(r, i, adet, alan="destek"):
    diger = [j for j in range(len(TEMA)) if j != i]
    secim = r.sample(diger, adet)
    return [r.choice(TEMA[j][2]) if alan == "destek" else TEMA[j][1] for j in secim]


ON = ["", "Aşağıdaki paragrafı okuyunuz.\n\n", "Paragrafı dikkatle okuyunuz.\n\n"]


@K.aile(kod="9.1", sinif=9, unite="Anlam Arayışı — paragraf", kazanim="Paragrafta ana düşünce (beceri)", formlar=4)
def ana_dusunce(r, f):
    i = r.choice(DUSUNCELI)
    c = _paragraf(r, i, n=r.choice([3, 4]))
    dogru = TEMA[i][1]
    soru = r.choice(ON) + _yaz(c) + "\n\n" + ["Bu paragrafta asıl anlatılmak istenen aşağıdakilerden hangisidir?",
                                            "Bu paragrafın ana düşüncesi aşağıdakilerden hangisidir?",
                                            "Bu paragraftan çıkarılabilecek en kapsamlı yargı aşağıdakilerden hangisidir?",
                                            "Yazarın bu paragrafta vurgulamak istediği düşünce hangisidir?"][f]
    ayrinti = r.choice([x for x in c if x != dogru])                  # güçlü çeldirici: paragraftaki bir yardımcı düşünce
    yanlis = [ayrinti] + [TEMA[j][1] for j in r.sample([x for x in DUSUNCELI if x != i], 3)]
    return Soru(soru, cozum=["Ana düşünce, paragraftaki bütün cümlelerin desteklediği en genel yargıdır.",
                             "Destek cümleleri hep aynı yargıyı açıklıyor ve örneklendiriyor.",
                             f"Bu yargı paragrafta açıkça yer alıyor: \"{dogru}\"",
                             f"\"{ayrinti}\" paragrafta geçse de yalnızca bir ayrıntıdır (yardımcı düşünce); tüm paragrafı kapsamaz.",
                             "Diğer seçenekler paragrafta işlenmeyen başka konulara aittir."],
                sonuc=dogru, dogru=dogru, secenekler=[dogru] + yanlis, bicim=lambda t: t, sirali=False, zorluk=1)


@K.aile(kod="9.1", sinif=9, unite="Anlam Arayışı — paragraf", kazanim="Paragrafta yardımcı düşünce (beceri)", formlar=3)
def deginilmeyen(r, f):
    i = r.randrange(len(TEMA))
    bicim, ana, destek = TEMA[i]
    c = _paragraf(r, i, n=4)
    var = [x for x in c if x != ana]
    kontrol(len(var) >= 4)
    yok = _baska(r, i, 1)[0]
    soru = r.choice(ON) + _yaz(c) + "\n\n" + ["Bu paragrafta aşağıdakilerden hangisine değinilmemiştir?",
                                            "Bu paragrafa göre aşağıdakilerden hangisi söylenemez?",
                                            "Aşağıdaki cümlelerden hangisi bu paragrafta yer almaz?"][f]
    return Soru(soru, cozum=["Seçenekler tek tek paragrafla karşılaştırılır.",
                             "Dört seçenek paragraftaki cümlelerle birebir örtüşüyor.",
                             f"\"{yok}\" cümlesi ise paragrafın konusuyla ilgisizdir ve paragrafta geçmez."],
                sonuc=yok, dogru=yok, secenekler=[yok] + r.sample(var, 4), bicim=lambda t: t, sirali=False)


@K.aile(kod="10.1", sinif=10, unite="Anlam Arayışı — paragraf", kazanim="Paragraf tamamlama (beceri)", formlar=2)
def bosluk(r, f):
    i = r.randrange(len(TEMA))
    c = _paragraf(r, i, n=4, ana_yer=0)
    k = r.randrange(1, len(c))
    eksik = c[k]
    goster = c[:k] + ["(...)"] + c[k + 1:]
    yanlis = _baska(r, i, 4)
    soru = r.choice(ON) + _yaz(goster) + "\n\n" + ["Bu paragrafta boş bırakılan yere aşağıdakilerden hangisi getirilmelidir?",
                                                 "Paragrafın akışına göre (...) ile gösterilen yere hangi cümle gelmelidir?"][f]
    return Soru(soru, cozum=["Boşluğa gelecek cümle hem önceki hem sonraki cümleyle konu bakımından uyumlu olmalıdır.",
                             f"Paragrafın konusu: {TEMA[i][1].rstrip('.')}.",
                             f"Bu konuyu sürdüren seçenek: \"{eksik}\"", "Diğer seçenekler başka konulara aittir."],
                sonuc=eksik, dogru=eksik, secenekler=[eksik] + yanlis, bicim=lambda t: t, sirali=False)


ROMA = ["I", "II", "III", "IV", "V"]


@K.aile(kod="10.1", sinif=10, unite="Anlam Arayışı — paragraf", kazanim="Akışı bozan cümle (beceri)", formlar=2)
def akis_bozan(r, f):
    i = r.randrange(len(TEMA))
    c = _paragraf(r, i, n=4, ana_yer=0)[:4]
    yabanci = _baska(r, i, 1)[0]
    yer = r.randrange(1, 5)
    c.insert(yer, yabanci)
    c = c[:5]
    kontrol(yabanci in c)
    metin = " ".join(f"({ROMA[j]}) {x}" for j, x in enumerate(c))
    dogru = ROMA[c.index(yabanci)]
    soru = r.choice(ON) + metin + "\n\n" + ["Bu paragrafta numaralanmış cümlelerden hangisi düşüncenin akışını bozmaktadır?",
                                          "Numaralanmış cümlelerden hangisi paragrafın bütünlüğüne uymaz?"][f]
    return Soru(soru, cozum=[f"Paragrafın konusu: {TEMA[i][1].rstrip('.')}.",
                             "Cümleler sırayla bu konuyla ilişkisine göre incelenir.",
                             f"{dogru} numaralı cümle (\"{yabanci}\") başka bir konudan söz ettiği için akışı bozar."],
                sonuc=f"{dogru} numaralı cümle", dogru=dogru, secenekler=ROMA[:], bicim=lambda t: t, sirali=False)


@K.aile(kod="9.1", sinif=9, unite="Anlamın Yapı Taşları — anlatım", kazanim="Anlatım biçimleri (beceri)", formlar=2)
def anlatim_bicimi(r, f):
    i = r.randrange(len(TEMA))
    bicim = TEMA[i][0]
    c = _paragraf(r, i, n=4)
    soru = r.choice(ON) + _yaz(c) + "\n\n" + ["Bu paragrafta ağırlıklı olarak hangi anlatım biçimi kullanılmıştır?",
                                            "Bu paragrafın anlatımında öne çıkan anlatım biçimi aşağıdakilerden hangisidir?"][f]
    return Soru(soru, cozum=[f"Anlatım biçimleri: açıklama (bilgi verme), tartışma (bir görüşü karşıt görüşü çürüterek savunma), "
                             f"betimleme (ayrıntılarla resmetme), öyküleme (olayları zaman sırasıyla anlatma).",
                             f"Bu paragraf {BICIM_ACIK[bicim]} amacı taşıyor.", f"Bu nedenle anlatım biçimi: {bicim}."],
                sonuc=bicim.capitalize(), dogru=bicim.capitalize(), secenekler=[b.capitalize() for b in BICIMLER], bicim=lambda t: t, sirali=False)
