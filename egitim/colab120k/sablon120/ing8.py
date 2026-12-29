"""Adım 8 (İngilizce) — 120K için yazılmış yeni tablolar: eğitim, toplum, iş, bilim sözcükleri; sıfat ve fiiller; zamanların
kullanımı; edilgen yapı; koşul türleri; ilgi zamirleri; dolaylı anlatım dönüşümleri; gerund/mastar; zaman edatları; bağlaçlar;
iletişim işlevleri. 100K İngilizce tablolarındaki sözcükler tekrar edilmez. Yönerge Türkçe, örnekler İngilizcedir."""
from kayit import Kayit
from sablonlar.tablo import T

KAYIT = Kayit("ingilizce", "ING")
K = KAYIT
TR = ("Türkçe anlamı", "Türkçe anlamı", "{ad}: {deger}.")
V1, V2, V3 = "1. Ünite: Vocabulary (Sözcük Bilgisi)", "2. Ünite: Grammar (Dil Bilgisi)", "3. Ünite: Reading and Communication (Okuma ve İletişim)"

T(K, "kelime_egitim", "sözcük", "ING-I02", 10, V1, "Vocabulary: Education", ("ad", "tr"), [
    ("research", "araştırma"), ("knowledge", "bilgi"), ("skill", "beceri"), ("degree", "diploma, derece"), ("scholarship", "burs"),
    ("essay", "kompozisyon, deneme"), ("lecture", "ders anlatımı, konferans"), ("semester", "dönem, yarıyıl"), ("certificate", "sertifika"),
    ("attend", "katılmak, devam etmek"), ("apply", "başvurmak"), ("require", "gerektirmek"), ("revise", "tekrar etmek, gözden geçirmek"),
    ("memorize", "ezberlemek"), ("cheat", "kopya çekmek"), ("term", "dönem"), ("enrol", "kaydolmak"), ("tutor", "özel öğretmen"),
], {"tr": TR})

T(K, "kelime_toplum", "sözcük", "ING-I03", 11, V1, "Vocabulary: Society", ("ad", "tr"), [
    ("citizen", "vatandaş"), ("government", "hükümet"), ("election", "seçim"), ("law", "yasa, hukuk"), ("rights", "haklar"),
    ("poverty", "yoksulluk"), ("charity", "hayır kurumu"), ("volunteer", "gönüllü"), ("community", "topluluk"), ("tradition", "gelenek"),
    ("population", "nüfus"), ("generation", "kuşak, nesil"), ("equality", "eşitlik"), ("freedom", "özgürlük"), ("crime", "suç"),
    ("justice", "adalet"), ("debate", "tartışma, münazara"), ("opinion", "görüş, fikir"),
], {"tr": TR})

T(K, "kelime_is", "sözcük", "ING-I03", 11, V1, "Vocabulary: Business and Money", ("ad", "tr"), [
    ("company", "şirket"), ("manager", "yönetici"), ("profit", "kâr"), ("budget", "bütçe"), ("income", "gelir"), ("loan", "kredi, borç"),
    ("invest", "yatırım yapmak"), ("contract", "sözleşme"), ("meeting", "toplantı"), ("schedule", "program, çizelge"), ("staff", "personel"),
    ("career", "kariyer"), ("earn", "kazanmak"), ("hire", "işe almak"), ("retire", "emekli olmak"), ("colleague", "iş arkadaşı"),
], {"tr": TR})

T(K, "kelime_bilim", "sözcük", "ING-I04", 11, V1, "Vocabulary: Science", ("ad", "tr"), [
    ("experiment", "deney"), ("laboratory", "laboratuvar"), ("scientist", "bilim insanı"), ("discovery", "keşif"), ("theory", "kuram"),
    ("evidence", "kanıt"), ("planet", "gezegen"), ("universe", "evren"), ("gravity", "yer çekimi"), ("cell", "hücre"),
    ("telescope", "teleskop"), ("microscope", "mikroskop"), ("measure", "ölçmek"), ("observe", "gözlemlemek"), ("sample", "örnek, numune"),
    ("data", "veri"),
], {"tr": TR})

T(K, "sifat2", "sıfat", "ING-I01", 10, V1, "Vocabulary: Feelings and Character (2)", ("ad", "tr"), [
    ("curious", "meraklı"), ("confident", "kendinden emin"), ("reliable", "güvenilir"), ("careless", "dikkatsiz"), ("careful", "dikkatli"),
    ("calm", "sakin"), ("nervous", "gergin"), ("grateful", "minnettar"), ("ambitious", "hırslı"), ("creative", "yaratıcı"),
    ("independent", "bağımsız"), ("upset", "üzgün, keyifsiz"), ("disappointed", "hayal kırıklığına uğramış"), ("embarrassed", "utanmış, mahcup"),
    ("relieved", "rahatlamış"), ("confused", "kafası karışmış"), ("satisfied", "memnun"), ("frightened", "korkmuş"),
], {"tr": TR})

T(K, "fiil2", "fiil", "ING-I06", 10, V1, "Vocabulary: Common Verbs (2)", ("ad", "tr"), [
    ("suggest", "önermek"), ("encourage", "cesaretlendirmek"), ("prevent", "önlemek"), ("reduce", "azaltmak"), ("solve", "çözmek"),
    ("discover", "keşfetmek"), ("respect", "saygı duymak"), ("share", "paylaşmak"), ("compare", "karşılaştırmak"), ("support", "desteklemek"),
    ("wonder", "merak etmek"), ("realize", "fark etmek"), ("manage", "başarmak, idare etmek"), ("deliver", "teslim etmek"),
    ("repair", "onarmak"), ("pretend", "-mış gibi yapmak"), ("hesitate", "tereddüt etmek"),
], {"tr": TR})

T(K, "tense_use", "zaman", "ING-I07", 9, V2, "Tenses: use, structure and signal words", ("ad", "kullanim", "yapi", "ipucu"), [
    ("Simple Present", "alışkanlıklar ve genel doğrular", "V1 / V1-s (he, she, it)", "usually, every day, often"),
    ("Present Continuous", "şu anda süren eylemler", "am/is/are + V-ing", "now, at the moment, look!"),
    ("Simple Past", "geçmişte tamamlanmış eylemler", "V2 (did + V1 olumsuz ve soruda)", "yesterday, last year, ago"),
    ("Past Continuous", "geçmişte belli bir anda süren eylemler", "was/were + V-ing", "while, at 8 pm yesterday"),
    ("Present Perfect", "geçmişte başlayıp etkisi süren ya da deneyim bildiren eylemler", "have/has + V3", "already, yet, ever, never, just"),
    ("Present Perfect Continuous", "geçmişte başlayıp hâlâ süren eylemler", "have/has been + V-ing", "for two hours, since morning, all day"),
    ("Past Perfect", "geçmişteki başka bir eylemden önce tamamlanan eylemler", "had + V3", "before, after, by the time"),
    ("Future (will)", "anlık kararlar ve tahminler", "will + V1", "probably, I think, tomorrow"),
    ("Be going to", "önceden planlanmış niyetler ve kanıta dayalı tahminler", "am/is/are going to + V1", "next week, look at those clouds"),
    ("Future Continuous", "gelecekte belli bir anda sürüyor olacak eylemler", "will be + V-ing", "this time tomorrow"),
    ("Future Perfect", "gelecekteki bir zamandan önce tamamlanmış olacak eylemler", "will have + V3", "by next year, by the time"),
], {"kullanim": ("kullanımı", "Kullanımı", "{ad}: {deger}."), "yapi": ("yapısı", "Yapısı", "{ad}: {deger}."),
    "ipucu": ("ipucu sözcükleri", "İpucu sözcükleri", "{ad}: {deger}.")}, capraz=True)

T(K, "passive_form", "edilgen cümlenin zamanı", "ING-I10", 11, V2, "Passive voice structures", ("ad", "yapi", "ornek"), [
    ("Simple Present", "am/is/are + V3", "English is spoken here."), ("Simple Past", "was/were + V3", "The bridge was built in 1990."),
    ("Present Continuous", "am/is/are being + V3", "The room is being cleaned."), ("Past Continuous", "was/were being + V3", "The car was being repaired."),
    ("Present Perfect", "have/has been + V3", "The letters have been sent."), ("Past Perfect", "had been + V3", "The work had been finished."),
    ("Future (will)", "will be + V3", "The results will be announced."), ("Modal (can, must…)", "modal + be + V3", "The homework must be done."),
    ("Be going to", "am/is/are going to be + V3", "A new school is going to be opened."),
], {"yapi": ("edilgen yapısı", "Edilgen yapısı", "{ad}: {deger}."), "ornek": ("örnek cümle", "Örnek cümle", "{ad}: {deger}.")})

T(K, "conditional_type", "koşul yapısı", "ING-I10", 11, V2, "Conditional sentences and wishes", ("ad", "yapi", "kullanim"), [
    ("Type 0", "If + present, present", "her zaman geçerli genel doğrular"),
    ("Type 1", "If + present, will + V1", "gelecekte gerçekleşmesi olası durumlar"),
    ("Type 2", "If + past, would + V1", "şimdiki ya da gelecekteki gerçek dışı durumlar"),
    ("Type 3", "If + past perfect, would have + V3", "geçmişteki gerçekleşmemiş durumlar"),
    ("Unless", "unless + olumlu cümle", "'if ... not' anlamında olumsuz koşul"),
    ("I wish + past", "I wish + V2", "şimdiki durumla ilgili pişmanlık ya da istek"),
    ("I wish + past perfect", "I wish + had + V3", "geçmişle ilgili pişmanlık"),
], {"yapi": ("yapısı", "Yapısı", "{ad}: {deger}."), "kullanim": ("kullanımı", "Kullanımı", "{ad}: {deger}.")}, capraz=True)

T(K, "relative_pronoun", "ilgi zamiri", "ING-I10", 11, V2, "Relative pronouns", ("ad", "kullanim", "ornek"), [
    ("who", "insanlar için", "The girl who lives next door is a doctor."),
    ("which", "nesneler ve hayvanlar için", "The book which I bought is interesting."),
    ("whose", "sahiplik bildirmek için", "That's the man whose car was stolen."),
    ("where", "yerler için", "This is the town where I was born."),
    ("when", "zaman için", "I remember the day when we first met."),
    ("whom", "resmî dilde insanlar için nesne konumunda", "The teacher whom we visited was very kind."),
    ("why", "neden bildirmek için", "That is the reason why he left early."),
], {"kullanim": ("kullanımı", "Kullanımı", "{ad}: {deger}."), "ornek": ("örnek cümle", "Örnek cümle", "{ad}: {deger}.")})

T(K, "reported_change", "doğrudan anlatım ögesi", "ING-I10", 11, V2, "Reported speech changes", ("ad", "donusum"), [
    ("am/is", "was"), ("are", "were"), ("Simple Present", "Simple Past"), ("Present Continuous", "Past Continuous"),
    ("Simple Past", "Past Perfect"), ("will", "would"), ("can", "could"), ("may", "might"), ("must", "had to"),
    ("now", "then"), ("today", "that day"), ("tomorrow", "the next day (the following day)"), ("yesterday", "the day before"),
    ("here", "there"), ("this", "that"),
], {"donusum": ("dolaylı anlatımdaki karşılığı", "Dolaylı anlatımdaki karşılığı", "{ad} → {deger}.")})

T(K, "gerund_inf", "fiil", "ING-I09", 10, V2, "Verbs followed by gerunds or infinitives", ("ad", "yapi"), [
    ("enjoy", "V-ing (gerund)"), ("avoid", "V-ing (gerund)"), ("finish", "V-ing (gerund)"), ("mind", "V-ing (gerund)"), ("keep", "V-ing (gerund)"),
    ("give up", "V-ing (gerund)"), ("practise", "V-ing (gerund)"),
    ("want", "to + V1 (infinitive)"), ("decide", "to + V1 (infinitive)"), ("hope", "to + V1 (infinitive)"), ("plan", "to + V1 (infinitive)"),
    ("refuse", "to + V1 (infinitive)"), ("promise", "to + V1 (infinitive)"), ("afford", "to + V1 (infinitive)"),
    ("let", "nesne + V1 (bare infinitive)"), ("make (birine yaptırmak)", "nesne + V1 (bare infinitive)"),
], {"yapi": ("ardından gelen yapı", "Ardından gelen yapı", "{ad}: {deger}.")})

T(K, "preposition", "zaman ifadesi", "ING-I08", 9, V2, "Prepositions of time (in / on / at)", ("ad", "edat"), [
    ("___ Monday", "on"), ("___ my birthday", "on"), ("___ 15 May", "on"), ("___ Christmas Day", "on"),
    ("___ July", "in"), ("___ 2020", "in"), ("___ summer", "in"), ("___ the morning", "in"), ("___ the 21st century", "in"),
    ("___ 7 o'clock", "at"), ("___ night", "at"), ("___ the moment", "at"), ("___ noon", "at"),
], {"edat": ("kullanılan edat", "Kullanılan edat", "{ad}: {deger}.")})

T(K, "baglac", "bağlaç", "ING-I09", 10, V2, "Linking words and their meanings", ("ad", "tr"), [
    ("although", "-e rağmen, -diği hâlde"), ("because", "çünkü"), ("so", "bu yüzden"), ("however", "ancak, bununla birlikte"),
    ("therefore", "bu nedenle"), ("unless", "-medikçe, -mezse"), ("while", "-iken"), ("whereas", "oysa, -e karşın"),
    ("in order to", "-mek için"), ("as soon as", "-ir -mez"), ("despite", "-e rağmen (isim ya da V-ing ile)"), ("until", "-e kadar"),
    ("moreover", "üstelik"),
], {"tr": TR})

T(K, "islev", "iletişim işlevi", "ING-I12", 9, V3, "Language functions in dialogues", ("ad", "ifade"), [
    ("Öneride bulunma", "Why don't we go to the cinema?"), ("İzin isteme", "May I open the window?"), ("Tavsiye verme", "If I were you, I would see a doctor."),
    ("Yardım teklif etme", "Shall I carry your bag?"), ("Kibarca rica etme", "Could you pass me the salt, please?"),
    ("Katılma", "I couldn't agree more."), ("Katılmama", "I'm afraid I don't agree with you."), ("Özür dileme", "I'm sorry for being late."),
    ("Şikâyet etme", "I'm not happy with the service here."), ("Tercih belirtme", "I'd rather stay at home tonight."),
    ("Davet etme", "Would you like to come to my party?"), ("Daveti kibarca reddetme", "I'd love to, but I have to study."),
    ("Yol sorma", "How can I get to the station?"), ("Teşekkür etme", "Thank you so much for your help."),
], {"ifade": ("uygun ifade", "Uygun ifade", "{ad}: \"{deger}\"")})
