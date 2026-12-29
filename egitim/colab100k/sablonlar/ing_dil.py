"""İngilizce — kodla doğrulanan dil bilgisi aileleri. Doğru cevap kurallardan hesaplanır; çeldiriciler
yalnızca gerçekten yanlış olan biçimlerden seçilir (ör. geçmiş zaman sorusunda past continuous çeldirici yapılmaz)."""
from cekirdek import Soru
from .ing import KAYIT as K
from .ortak import kontrol


def sec(soru, dogru, yanlis, cozum, r):
    y = [x for x in dict.fromkeys(yanlis) if x != dogru]
    kontrol(len(y) >= 4)
    return Soru(soru, cozum=cozum, sonuc=dogru, dogru=dogru, secenekler=[dogru] + r.sample(y, 4), bicim=lambda t: t, sirali=False)


# fiil: (yalın, 3. tekil, -ing, V2, V3, nesne)
FIIL = [("play", "plays", "playing", "played", "played", "football"), ("watch", "watches", "watching", "watched", "watched", "a documentary"),
        ("read", "reads", "reading", "read", "read", "a newspaper"), ("write", "writes", "writing", "wrote", "written", "an email"),
        ("cook", "cooks", "cooking", "cooked", "cooked", "dinner"), ("clean", "cleans", "cleaning", "cleaned", "cleaned", "the kitchen"),
        ("visit", "visits", "visiting", "visited", "visited", "the museum"), ("study", "studies", "studying", "studied", "studied", "chemistry"),
        ("drink", "drinks", "drinking", "drank", "drunk", "orange juice"), ("eat", "eats", "eating", "ate", "eaten", "breakfast"),
        ("buy", "buys", "buying", "bought", "bought", "fresh bread"), ("wash", "washes", "washing", "washed", "washed", "the car"),
        ("paint", "paints", "painting", "painted", "painted", "the fence"), ("take", "takes", "taking", "took", "taken", "photos"),
        ("make", "makes", "making", "made", "made", "a cake"), ("teach", "teaches", "teaching", "taught", "taught", "history"),
        ("sing", "sings", "singing", "sang", "sung", "folk songs"), ("fix", "fixes", "fixing", "fixed", "fixed", "the old bike"),
        ("carry", "carries", "carrying", "carried", "carried", "heavy boxes"), ("plan", "plans", "planning", "planned", "planned", "a trip")]
OZNE = [("I", "1"), ("You", "pl"), ("We", "pl"), ("They", "pl"), ("He", "3"), ("She", "3"), ("My brother", "3"), ("Our teacher", "3"), ("My parents", "pl"),
        ("The students", "pl"), ("Elif", "3"), ("Can and Deniz", "pl")]
ZAMAN = {"ps": ["every day", "every weekend", "twice a week", "on Sundays", "every evening"],
         "pc": ["right now", "at the moment", "at present"],
         "past": ["yesterday", "last weekend", "two days ago", "last summer", "in 2019"],
         "fut": ["tomorrow", "next week", "next summer", "in two days"]}
TENSE_AD = {"ps": "simple present", "pc": "present continuous", "past": "simple past", "fut": "future (will)", "pp": "present perfect", "pastc": "past continuous"}


def bicimler(f, kisi):
    be = {"1": "am", "3": "is", "pl": "are"}[kisi]
    have = "has" if kisi == "3" else "have"
    was = "were" if kisi == "pl" else "was"
    return {"ps": f[1] if kisi == "3" else f[0], "pc": f"{be} {f[2]}", "past": f[3], "fut": f"will {f[0]}", "pp": f"{have} {f[4]}", "pastc": f"{was} {f[2]}"}


def uyumsuz(f, kisi):
    """Kişi uyumu hatalı biçimler (her zaman yanlış)."""
    yanlis_be = {"1": "is", "3": "are", "pl": "is"}[kisi]
    return [f"{yanlis_be} {f[2]}", f"{'have' if kisi == '3' else 'has'} {f[4]}", f"{'was' if kisi == 'pl' else 'were'} {f[2]}",
            f[0] if kisi == "3" else f[1], f"will {f[1]}", f"{f[2]}", f"to {f[0]}"]


# Her zaman için çeldirici olabilecek (kesinlikle yanlış) zamanlar; geniş zaman sorusunda yalnızca kişi uyumu hataları kullanılır
CELDIRICI = {"ps": [], "pc": ["ps", "past", "fut", "pp"], "past": ["ps", "fut", "pp"], "fut": ["past", "pp"],
             "pp": ["ps", "pc", "past", "fut"], "pastc": ["ps", "pc", "fut", "pp"]}


def zaman_cumlesi(r, tense):
    f = r.choice(FIIL)
    ozne, kisi = r.choice(OZNE)
    if tense == "pp":
        f = r.choice([x for x in FIIL if x[0] in ("play", "study", "teach", "paint", "visit", "plan")])
        sure = r.choice(["since 2018", "since last year", "for three years", "for a long time", "since January"])
        cumle = f"{ozne} ___ {f[5]} {sure}."
        if f[0] in ("visit", "paint", "plan"):
            cumle = f"{ozne} ___ {f[5]} several times {r.choice(['since 2018', 'since last year', 'since January'])}."
    elif tense == "pastc":
        olay = r.choice(["the phone rang", "the lights went out", "it started to rain", "the guests arrived"])
        cumle = f"While {ozne[0].lower() + ozne[1:] if ozne not in ('I', 'Elif', 'Can and Deniz') else ozne} ___ {f[5]}, {olay}."
    else:
        zaman = r.choice(ZAMAN[tense])
        cumle = f"{ozne} ___ {f[5]} {zaman}." if tense != "pc" else r.choice([f"{ozne} ___ {f[5]} {zaman}.", f"Look! {ozne} ___ {f[5]}."])
    return f, kisi, cumle


@K.aile(kod="9.2", sinif=9, unite="Grammar", kazanim="Verb tenses", formlar=12)
def zamanlar(r, f):
    tense = ["ps", "pc", "past", "fut", "pp", "pastc"][f % 6]
    fiil, kisi, cumle = zaman_cumlesi(r, tense)
    bc = bicimler(fiil, kisi)
    dogru = bc[tense]
    yanlis = [bc[t] for t in CELDIRICI[tense]] + uyumsuz(fiil, kisi)
    soru = cumle if f < 6 else f"Choose the option that best completes the sentence.\n{cumle}"
    return sec(soru, dogru, yanlis, [f"Zaman ifadesi {TENSE_AD[tense]} gerektirir.", f"Doğru biçim: {dogru}."], r)


@K.aile(kod="9.2", sinif=9, unite="Grammar", kazanim="Time expressions", formlar=4)
def zaman_ifadesi(r, f):
    tense = ["ps", "pc", "past", "fut"][f]
    fiil = r.choice(FIIL)
    ozne, kisi = r.choice([o for o in OZNE if o[0] not in ("I",)])
    bc = bicimler(fiil, kisi)
    dogru = r.choice(ZAMAN[tense])
    yanlis = [z for t, zs in ZAMAN.items() if t != tense and not (tense == "fut" and t == "pc") for z in zs]
    return sec(f"Which time expression completes the sentence correctly?\n{ozne} {bc[tense]} {fiil[5]} ___.", dogru, yanlis,
               [f"\"{bc[tense]}\" {TENSE_AD[tense]} biçimidir.", f"Uygun zaman ifadesi: {dogru}."], r)


SIFAT = [("big", "bigger", "biggest", "box"), ("tall", "taller", "tallest", "building"), ("hot", "hotter", "hottest", "cup of tea"), ("cheap", "cheaper", "cheapest", "shirt"),
         ("fast", "faster", "fastest", "car"), ("old", "older", "oldest", "house"), ("heavy", "heavier", "heaviest", "bag"), ("easy", "easier", "easiest", "question"),
         ("long", "longer", "longest", "river"), ("expensive", "more expensive", "most expensive", "watch"), ("comfortable", "more comfortable", "most comfortable", "chair"),
         ("interesting", "more interesting", "most interesting", "book"), ("dangerous", "more dangerous", "most dangerous", "road"), ("beautiful", "more beautiful", "most beautiful", "garden"),
         ("good", "better", "best", "restaurant"), ("bad", "worse", "worst", "film"), ("busy", "busier", "busiest", "street"), ("thin", "thinner", "thinnest", "slice")]


def sifat_yanlis(s):
    a, c, sup, _ = s
    yan = [a, sup, f"the {c}", f"more {c}" if not c.startswith("more") else f"most {a}", f"{a}er" if not a.endswith("e") else f"{a}r", f"the most {c}",
           f"more {a}" if not c.startswith("more") else f"{a}er", f"most {a}", c]
    return yan


@K.aile(kod="9.3", sinif=9, unite="Grammar", kazanim="Comparatives and superlatives", formlar=5)
def karsilastirma(r, f):
    s = r.choice(SIFAT)
    a, c, sup, n = s
    if f in (0, 1):
        soru = f"This {n} is ___ than that one." if f == 0 else f"Choose the correct option.\nMy {n} is ___ than yours."
        return sec(soru, c, [x for x in sifat_yanlis(s) if x != c], [f"\"than\" karşılaştırma (comparative) ister: {a} → {c}."], r)
    if f in (2, 3):
        dogru = f"the {sup}"
        soru = f"It is ___ {n} in the whole town." if f == 2 else f"Choose the correct option.\nThis is ___ {n} I have ever seen."
        yan = [c, f"the {c}", sup if not sup.startswith("most") else f"the {a}", f"more {sup}" if not sup.startswith("most") else f"most {c}", a, f"the most {c}", f"the {a}"]
        return sec(soru, dogru, yan, [f"Üstünlük (superlative): the + {sup}."], r)
    return sec(f"My {n} is as ___ as yours.", a, [c, f"the {sup}", f"more {a}", sup, f"the {c}"], ["\"as ... as\" yapısında sıfatın yalın hâli kullanılır."], r)


COGUL = [("child", "children"), ("man", "men"), ("woman", "women"), ("tooth", "teeth"), ("foot", "feet"), ("mouse", "mice"), ("person", "people"), ("box", "boxes"),
         ("city", "cities"), ("baby", "babies"), ("knife", "knives"), ("leaf", "leaves"), ("potato", "potatoes"), ("bus", "buses"), ("watch", "watches"), ("toy", "toys"),
         ("day", "days"), ("sheep", "sheep"), ("dish", "dishes"), ("wife", "wives")]


@K.aile(kod="9.1", sinif=9, unite="Grammar", kazanim="Plural nouns", formlar=2)
def cogul(r, f):
    t, c = r.choice(COGUL)
    yan = [t + "s", t + "es", t + "ies", t[:-1] + "ies", t + "en", c + "s", t + "'s", t[:-1] + "ves", t[:-2] + "ves"]
    yan = [y for y in yan if y != c and len(y) > 2]
    if f == 0:
        return sec(f"What is the plural form of \"{t}\"?", c, yan, [f"{t} → {c}."], r)
    return sec(f"Choose the correct option.\nThere are three ___ in the picture. ({t})", c, yan, [f"Çoğul biçim: {c}."], r)


A_AN = [("an", "hour"), ("a", "university"), ("an", "umbrella"), ("a", "European city"), ("an", "honest man"), ("an", "apple"), ("a", "horse"), ("an", "elephant"),
        ("a", "uniform"), ("an", "orange"), ("a", "banana"), ("an", "egg"), ("a", "useful book"), ("an", "interesting story"), ("a", "house"), ("an", "island"),
        ("a", "one-way ticket"), ("an", "old car"), ("a", "young girl"), ("an", "easy question")]


@K.aile(kod="9.1", sinif=9, unite="Grammar", kazanim="Articles a / an", formlar=2)
def a_an(r, f):
    dogrular = [f"{a} {n}" for a, n in A_AN]
    yanlislar = [f"{'a' if a == 'an' else 'an'} {n}" for a, n in A_AN]
    if f == 0:
        d = r.choice(dogrular)
        return sec("Which of the following is correct?", d, yanlislar, ["\"an\" ünlü sesle, \"a\" ünsüz sesle başlayan sözcüklerden önce gelir (yazıma değil, söyleyişe bakılır).", f"Doğru: {d}."], r)
    d = r.choice(yanlislar)
    return sec("Which of the following is NOT correct?", d, dogrular, ["\"an\" ünlü sesle, \"a\" ünsüz sesle başlayan sözcüklerden önce gelir.", f"Yanlış olan: {d}."], r)


ZAMAN_ED = {"at": ["7 o'clock", "half past six", "noon", "midnight", "night", "8:30"], "on": ["Monday", "Friday evening", "15 May", "my birthday", "New Year's Day", "Sunday morning"],
            "in": ["July", "2019", "winter", "the morning", "the afternoon", "the 1990s"]}


@K.aile(kod="9.2", sinif=9, unite="Grammar", kazanim="Prepositions of time", formlar=2)
def zaman_edati(r, f):
    ed = r.choice(list(ZAMAN_ED))
    t = r.choice(ZAMAN_ED[ed])
    olay = r.choice(["The meeting is", "Our flight leaves", "The concert starts", "We usually go out", "The shop opens"])
    if f == 0:
        return sec(f"{olay} ___ {t}.", ed, ["in", "on", "at", "for", "to", "since"], [f"{t}: \"{ed}\" ile kullanılır (at: saat, on: gün/tarih, in: ay/yıl/mevsim/gün bölümleri)."], r)
    d = f"{ed} {t}"
    yan = [f"{e} {x}" for e in ZAMAN_ED for x in ZAMAN_ED[e] if e != ed]
    yan = [f"{e2} {x}" for e in ZAMAN_ED for x in ZAMAN_ED[e] for e2 in ZAMAN_ED if e2 != e]
    return sec("Which time expression is correct?", d, yan, [f"Doğru: {d}."], r)


SAYILABILIR = ["apples", "books", "students", "chairs", "friends", "eggs", "cars", "questions", "tomatoes", "photos"]
SAYILAMAZ = ["water", "money", "time", "sugar", "milk", "information", "advice", "furniture", "bread", "homework"]


@K.aile(kod="9.3", sinif=9, unite="Grammar", kazanim="Quantifiers", formlar=3)
def miktar(r, f):
    say = r.random() < 0.5
    n = r.choice(SAYILABILIR if say else SAYILAMAZ)
    if f == 0:
        d = "many" if say else "much"
        return sec(f"How ___ {n} do you need?", d, ["much" if say else "many", "few", "little", "lot", "any"], [f"\"{n}\" {'sayılabilir çoğul' if say else 'sayılamaz'} → how {d}."], r)
    if f == 1:
        d = "few" if say else "little"
        fiil = "are" if say else "is"
        return sec(f"There {fiil} only a ___ {n} left.", d, ["little" if say else "few", "many", "much", "lot", "some of"], [f"\"{n}\" {'sayılabilir' if say else 'sayılamaz'} → a {d}."], r)
    d = "a lot of"
    return sec(f"She has got ___ {n}, so she doesn't need any more.", d, ["a few of", "a little of", "many of", "much of", "lot"], ["\"a lot of\" hem sayılabilir hem sayılamaz isimlerle kullanılır."], r)


TAG = [("She", "is", "a doctor", "isn't she?"), ("They", "are", "at home", "aren't they?"), ("He", "can", "swim very well", "can't he?"), ("You", "will", "come to the party", "won't you?"),
       ("It", "is", "cold today", "isn't it?"), ("We", "were", "late again", "weren't we?"), ("She", "was", "at school yesterday", "wasn't she?"),
       ("They", "have", "finished their project", "haven't they?"), ("He", "has", "visited Paris", "hasn't he?"),
       ("She", "plays", "the piano", "doesn't she?"), ("You", "like", "chocolate", "don't you?"), ("They", "went", "to the beach", "didn't they?"),
       ("He", "isn't", "very tall", "is he?"), ("You", "don't", "eat meat", "do you?"), ("She", "can't", "drive", "can she?"), ("They", "didn't", "call you", "did they?")]


@K.aile(kod="10.2", sinif=10, unite="Grammar", kazanim="Question tags", formlar=2)
def soru_eki(r, f):
    s, aux, pred, tag = r.choice(TAG)
    zamir = {"I": "I", "You": "you", "We": "we", "They": "they", "He": "he", "She": "she", "It": "it"}[s]
    secen = [tag]
    for a in ["is", "isn't", "are", "aren't", "does", "doesn't", "do", "don't", "did", "didn't", "can", "can't", "will", "won't", "has", "hasn't", "have", "haven't", "was", "wasn't", "were", "weren't"]:
        secen.append(f"{a} {zamir}?")
    for z in ["he", "she", "it", "they", "you"]:
        if z != zamir:
            secen.append(f"{tag.split()[0]} {z}?")
    soru = f"{s} {aux} {pred}, ___" if f == 0 else f"Choose the correct question tag.\n{s} {aux} {pred}, ___"
    return sec(soru, tag, secen[1:], ["Olumlu cümleye olumsuz, olumsuz cümleye olumlu soru eki; yardımcı fiil ve zamir korunur.", f"Doğru: {tag}"], r)


EDILGEN = [("clean", "cleaned", "the classroom", False), ("write", "written", "the letters", True), ("build", "built", "the bridge", False), ("paint", "painted", "the walls", True),
           ("make", "made", "the cakes", True), ("sell", "sold", "the house", False), ("repair", "repaired", "the computers", True), ("deliver", "delivered", "the package", False),
           ("grow", "grown", "the vegetables", True), ("wash", "washed", "the dishes", True), ("translate", "translated", "the book", False), ("steal", "stolen", "the paintings", True)]
V2 = {"clean": "cleaned", "write": "wrote", "build": "built", "paint": "painted", "make": "made", "sell": "sold", "repair": "repaired", "deliver": "delivered", "grow": "grew",
      "wash": "washed", "translate": "translated", "steal": "stole"}


@K.aile(kod="11.3", sinif=11, unite="Grammar", kazanim="Passive voice", formlar=3)
def edilgen(r, f):
    v, v3, nesne, cogul_ = r.choice(EDILGEN)
    ozne = nesne[0].upper() + nesne[1:]
    if f == 0:
        be = "were" if cogul_ else "was"
        d = f"{be} {v3}"
        yan = [f"{'was' if cogul_ else 'were'} {v3}", f"{'are' if cogul_ else 'is'} {v3}", V2[v], f"{be} {V2[v]}" if V2[v] != v3 else f"{be} {v}", f"has {v3}", f"{be} {v}ing" if not v.endswith("e") else f"{be} {v[:-1]}ing"]
        return sec(f"{ozne} ___ last year.", d, yan, [f"Geçmiş zaman edilgen: {be} + V3 ({v3}); özne {'çoğul' if cogul_ else 'tekil'}."], r)
    if f == 1:
        be = "are" if cogul_ else "is"
        d = f"{be} {v3}"
        yan = [f"{'is' if cogul_ else 'are'} {v3}", f"{'were' if cogul_ else 'was'} {v3}", f"{v}s", f"{be} {v}", f"{be} {v}ing" if not v.endswith("e") else f"{be} {v[:-1]}ing"]
        return sec(f"{ozne} ___ every week.", d, yan, [f"Geniş zaman edilgen: {be} + V3 ({v3})."], r)
    kim = r.choice(["Ahmet", "the workers", "my uncle", "a famous artist", "the team"])
    be = "were" if cogul_ else "was"
    d = f"{ozne} {be} {v3} by {kim}."
    yan = [f"{ozne} {'was' if cogul_ else 'were'} {v3} by {kim}.", f"{ozne} {be} {V2[v]} by {kim}." if V2[v] != v3 else f"{ozne} {be} {v} by {kim}.",
           f"{ozne} {'are' if cogul_ else 'is'} {v3} by {kim}.", f"{kim[0].upper() + kim[1:]} was {v3} {nesne}.", f"{ozne} {V2[v]} {kim}."]
    return sec(f"Which sentence is the passive form of \"{kim[0].upper() + kim[1:]} {V2[v]} {nesne}.\"?", d, yan, [f"Edilgen: nesne özne olur + {be} + {v3} + by {kim}."], r)


KOSUL = [("study harder", "pass the exam", "pass", "passed"), ("leave now", "catch the train", "catch", "caught"), ("save more money", "buy a new laptop", "buy", "bought"),
         ("practise every day", "win the competition", "win", "won"), ("ask the teacher", "understand the topic", "understand", "understood"),
         ("take a taxi", "arrive on time", "arrive", "arrived"), ("call her", "hear the good news", "hear", "heard"), ("go to bed early", "feel better", "feel", "felt")]
ZAMIR = ["you", "we", "they", "I"]


@K.aile(kod="11.4", sinif=11, unite="Grammar", kazanim="Conditional sentences", formlar=3)
def kosul(r, f):
    sart, sonuc, v, v3 = r.choice(KOSUL)
    z = r.choice(ZAMIR)
    nesne = sonuc.split(" ", 1)[1]
    ana = sart.split(" ", 1)
    if f == 0:
        sart_t = f"If {z} {sart}"
        d = f"will {v}"
        cumle = f"{sart_t}, {z} ___ {nesne}."
        tur = "1. tip (gerçek olasılık): If + simple present, will + V1."
    elif f == 1:
        v2 = {"study": "studied", "leave": "left", "save": "saved", "practise": "practised", "ask": "asked", "take": "took", "call": "called", "go": "went"}[ana[0]]
        cumle = f"If {z} {v2} {ana[1]}, {z} ___ {nesne}."
        d = f"would {v}"
        tur = "2. tip (gerçek dışı şimdi): If + simple past, would + V1."
    else:
        v3s = {"study": "studied", "leave": "left", "save": "saved", "practise": "practised", "ask": "asked", "take": "taken", "call": "called", "go": "gone"}[ana[0]]
        cumle = f"If {z} had {v3s} {ana[1]}, {z} ___ {nesne}."
        d = f"would have {v3}"
        tur = "3. tip (geçmişte gerçekleşmemiş durum): If + past perfect, would have + V3."
    yan = [f"will {v}", f"would {v}", f"would have {v3}", f"will have {v3}", f"would {v3}", f"had {v3}", f"will {v3}"]
    if f != 0:
        yan.append(v)
    return sec(cumle, d, yan, [tur, f"Doğru: {d}."], r)


ILGI = {"who": ["The man ___ helped me was very kind.", "The teacher ___ taught us English has retired.", "I know the girl ___ won the race."],
        "which": ["The book ___ you lent me is fantastic.", "The phone ___ I bought last week is broken.", "This is the bus ___ goes to the airport."],
        "where": ["This is the hotel ___ we stayed last summer.", "I visited the village ___ my father grew up.", "That is the café ___ we first met."],
        "when": ["I will never forget the day ___ we moved to Ankara.", "Summer is the season ___ most people go on holiday.", "Do you remember the year ___ you started school?"],
        "whose": ["The boy ___ bike was stolen called the police.", "I met a woman ___ son is a famous pianist.", "That's the student ___ essay won the prize."]}


@K.aile(kod="11.2", sinif=11, unite="Grammar", kazanim="Relative clauses", formlar=2)
def ilgi_zamiri(r, f):
    d = r.choice(list(ILGI))
    cumle = r.choice(ILGI[d])
    soru = cumle if f == 0 else f"Choose the correct relative pronoun.\n{cumle}"
    return sec(soru, d, [x for x in ILGI if x != d] + ["what"], [f"Öncül türüne göre ({'kişi' if d == 'who' else 'nesne' if d == 'which' else 'yer' if d == 'where' else 'zaman' if d == 'when' else 'iyelik'}) \"{d}\" kullanılır."], r)


GERUND_FIIL = [("enjoys", "enjoy"), ("avoided", "avoid"), ("finished", "finish"), ("doesn't mind", "mind"), ("keeps", "keep"), ("practises", "practise")]
INF_FIIL = [("wants", "want"), ("decided", "decide"), ("hopes", "hope"), ("is planning", "plan"), ("promised", "promise"), ("refused", "refuse"), ("agreed", "agree"), ("would like", "would like")]
EYLEM = [("swim", "swimming"), ("travel", "travelling"), ("cook", "cooking"), ("study", "studying"), ("write", "writing"), ("drive", "driving"), ("dance", "dancing"), ("paint", "painting")]


@K.aile(kod="10.3", sinif=10, unite="Grammar", kazanim="Gerunds and infinitives", formlar=2)
def gerund(r, f):
    ger = r.random() < 0.5
    ana, kok = r.choice(GERUND_FIIL if ger else INF_FIIL)
    v, ving = r.choice(EYLEM)
    d = ving if ger else f"to {v}"
    yan = [f"to {v}" if ger else ving, v, f"to {ving}", f"{v}s", f"{v}ed" if not v.endswith("e") else f"{v}d"]
    soru = f"My cousin {ana} ___ in her free time." if f == 0 else f"Choose the correct option.\nAyşe {ana} ___ abroad next year." if not ger else f"Choose the correct option.\nAyşe {ana} ___ at weekends."
    return sec(soru, d, yan, [f"\"{kok}\" fiilinden sonra {'-ing (gerund)' if ger else 'to + V1 (infinitive)'} gelir."], r)


DOLAYLI = [("I am tired", "was tired"), ("I like pizza", "liked pizza"), ("I will travel to Spain", "would travel to Spain"), ("I can swim", "could swim"),
           ("I am reading a book", "was reading a book"), ("I live in Izmir", "lived in Izmir"), ("I have a cat", "had a cat"), ("I want a new phone", "wanted a new phone"),
           ("I work at a bank", "worked at a bank"), ("I can't come", "couldn't come"), ("I am going to the market", "was going to the market"), ("I don't eat meat", "didn't eat meat")]


@K.aile(kod="11.4", sinif=11, unite="Grammar", kazanim="Reported speech", formlar=2)
def dolayli(r, f):
    dir_, rep = r.choice(DOLAYLI)
    ad, zamir = r.choice([("Anna", "she"), ("Mehmet", "he"), ("Zeynep", "she"), ("Can", "he"), ("Lucy", "she"), ("Murat", "he")])
    d = f"{ad} said that {zamir} {rep}."
    yalın = dir_[2:]
    yan = [f"{ad} said that I {rep}.", f"{ad} said that I {yalın}.", f"{ad} says that {zamir} {rep}.",
           f"{ad} said that {'he' if zamir == 'she' else 'she'} {rep}.", f"{ad} told that {zamir} {rep}."]
    if not (yalın.startswith("will") or yalın.startswith("can")):
        yan.append(f"{ad} said that {zamir} {yalın}.")  # kişi uyumu da bozuk olduğundan kesin yanlış
    soru = f"{ad} said, \"{dir_}.\" Which is the correct reported form?" if f == 0 else f"Choose the reported speech form of this sentence:\n{ad}: \"{dir_}.\""
    return sec(soru, d, yan, ["Dolaylı anlatımda zaman bir derece geçmişe kayar ve \"I\" konuşan kişiye göre he/she olur.", f"Doğru: {d}"], r)


ZAMIRLER = [("I", "me", "my", "mine"), ("you", "you", "your", "yours"), ("he", "him", "his", "his"), ("she", "her", "her", "hers"), ("we", "us", "our", "ours"), ("they", "them", "their", "theirs")]


@K.aile(kod="9.1", sinif=9, unite="Grammar", kazanim="Pronouns and possessives", formlar=3)
def zamirler(r, f):
    z = r.choice(ZAMIRLER)
    hepsi = sorted({x for t in ZAMIRLER for x in t})
    if f == 0:
        return sec(f"This bag belongs to {z[1]}. It is ___.", z[3], [x for x in hepsi if x != z[3]], [f"İyelik zamiri: {z[3]}."], r)
    if f == 1:
        kim = {"I": "me", "you": "you", "he": "him", "she": "her", "we": "us", "they": "them"}
        return sec(f"Can you help ___? ({z[0]})", z[1], [x for x in hepsi if x != z[1]], [f"Nesne zamiri: {z[1]}."], r)
    return sec(f"Choose the correct option.\n({z[0]}) This is ___ house.", z[2], [x for x in hepsi if x != z[2]], [f"İyelik sıfatı: {z[2]}."], r)


# Çeviri: (Türkçe, İngilizce doğru, [yanlış İngilizceler: farklı zaman/anlam])
CEVIRI = [("Kardeşim her akşam kitap okur.", "My brother reads a book every evening.", ["My brother read a book last evening.", "My brother is reading a book now.", "My brother will read a book tomorrow evening.", "My brother has read a book."]),
          ("Dün akşam annemle sinemaya gittik.", "We went to the cinema with my mother last night.", ["We go to the cinema with my mother every night.", "We are going to the cinema with my mother tonight.", "We will go to the cinema with my mother tomorrow.", "We have never been to the cinema with my mother."]),
          ("Şu anda mutfakta yemek pişiriyorum.", "I am cooking in the kitchen right now.", ["I cook in the kitchen every day.", "I cooked in the kitchen yesterday.", "I will cook in the kitchen later.", "I have cooked in the kitchen."]),
          ("Yarın büyükannemi ziyaret edeceğim.", "I will visit my grandmother tomorrow.", ["I visited my grandmother yesterday.", "I visit my grandmother every week.", "I am visiting my grandmother now.", "I have visited my grandmother."]),
          ("2015'ten beri bu şehirde yaşıyoruz.", "We have lived in this city since 2015.", ["We lived in this city in 2015.", "We will live in this city in 2015.", "We live in this city every year.", "We are leaving this city in 2015."]),
          ("O, çok güzel şarkı söyleyebilir.", "She can sing very well.", ["She can't sing very well.", "She sang very well.", "She must sing very well.", "She sings very badly."]),
          ("Bu sabah kahvaltı yapmadım.", "I didn't have breakfast this morning.", ["I had breakfast this morning.", "I don't have breakfast in the mornings.", "I won't have breakfast tomorrow morning.", "I am having breakfast now."]),
          ("Okulumuz şehrin merkezindedir.", "Our school is in the city centre.", ["Our school was in the city centre.", "Our school is near the city centre.", "Their school is in the city centre.", "Our school will be in the city centre."]),
          ("Annem bana yeni bir ceket aldı.", "My mother bought me a new jacket.", ["My mother buys me a new jacket.", "My mother will buy me a new jacket.", "I bought my mother a new jacket.", "My mother is buying me a new jacket."]),
          ("Hafta sonları genellikle bisiklete binerim.", "I usually ride my bike at weekends.", ["I rode my bike last weekend.", "I am riding my bike this weekend.", "I never ride my bike at weekends.", "I will ride my bike next weekend."]),
          ("Sınava daha çok çalışmalısın.", "You should study harder for the exam.", ["You studied harder for the exam.", "You shouldn't study for the exam.", "You can study harder for the exam.", "You will study harder for the exam."]),
          ("Kütüphanede yüksek sesle konuşmamalıyız.", "We mustn't talk loudly in the library.", ["We must talk loudly in the library.", "We don't have to talk in the library.", "We talked loudly in the library.", "We can talk loudly in the library."])]


@K.aile(kod="10.4", sinif=10, unite="Translation", kazanim="Türkçe–İngilizce çeviri", formlar=2)
def ceviri(r, f):
    tr, en, yan = r.choice(CEVIRI)
    if f == 0:
        return sec(f"\"{tr}\" cümlesinin İngilizce karşılığı aşağıdakilerden hangisidir?", en, yan + [y for t, e, ys in CEVIRI if e != en for y in [e]][:2], [f"Doğru çeviri: {en}"], r)
    return sec(f"Aşağıdaki İngilizce cümlelerden hangisi \"{tr}\" cümlesinin anlamını doğru verir?", en, yan + [e for t, e, ys in CEVIRI if e != en][:3], [f"Zaman ve anlam uyumu: {en}"], r)


DIYALOG = [("Would you like some more cake?", "Yes, please. It's delicious."), ("Thank you so much for your help.", "You're welcome."),
           ("I'm sorry I'm late.", "That's all right. Come in."), ("How are you today?", "I'm fine, thanks. And you?"), ("Can I open the window?", "Sure, go ahead."),
           ("Shall we go to the cinema tonight?", "Sounds great! What time?"), ("How much is this jacket?", "It's 45 dollars."),
           ("Excuse me, where is the post office?", "Go straight on and turn left at the bank."), ("What time is it?", "It's half past three."),
           ("How often do you go swimming?", "Twice a week."), ("What do you think of the new film?", "I found it really exciting."),
           ("I passed my driving test!", "Congratulations! Well done."), ("I've got a terrible headache.", "You should take some rest."),
           ("This is my friend, Ali.", "Nice to meet you, Ali."), ("What's the weather like today?", "It's sunny and warm."), ("Can you play the guitar?", "Yes, I can, but not very well.")]


@K.aile(kod="9.4", sinif=9, unite="Dialogue", kazanim="Diyalog tamamlama", formlar=2)
def diyalog(r, f):
    a, b = r.choice(DIYALOG)
    if f == 0:
        return sec(f"Choose the best response.\nA: {a}\nB: ___", b, [y for x, y in DIYALOG if y != b], [f"\"{a}\" ifadesine uygun yanıt: \"{b}\""], r)
    return sec(f"Choose the best question or statement for the response.\nA: ___\nB: {b}", a, [x for x, y in DIYALOG if x != a], [f"\"{b}\" yanıtı şu ifadeye verilir: \"{a}\""], r)


SAYI = {1: "one", 2: "two", 3: "three", 4: "four", 5: "five", 6: "six", 7: "seven", 8: "eight", 9: "nine", 10: "ten", 11: "eleven", 12: "twelve"}
DAK = {5: "five", 10: "ten", 15: "quarter", 20: "twenty", 25: "twenty-five", 30: "half"}


def saat_metni(h, mnt):
    if mnt == 0:
        return f"It's {SAYI[h]} o'clock."
    if mnt <= 30:
        return f"It's {DAK[mnt]} past {SAYI[h]}."
    return f"It's {DAK[60 - mnt]} to {SAYI[h % 12 + 1]}."


@K.aile(kod="9.1", sinif=9, unite="Daily Life", kazanim="Telling the time", formlar=2)
def saat(r, f):
    h, mnt = r.randint(1, 12), r.choice(range(0, 60, 5))
    d = saat_metni(h, mnt)
    yan = [saat_metni(h % 12 + 1, mnt), saat_metni(h, (mnt + 30) % 60), saat_metni(h, (60 - mnt) % 60) if mnt else saat_metni(h, 30),
           saat_metni((h - 2) % 12 + 1, mnt), saat_metni(h, (mnt + 15) % 60), saat_metni(h, (mnt + 5) % 60)]
    if f == 0:
        return sec(f"What time is it? ({h:02d}:{mnt:02d})", d, yan, [f"{h:02d}:{mnt:02d} → {d}"], r)
    zaman = [f"{h:02d}:{mnt:02d}"] + [f"{h % 12 + 1:02d}:{mnt:02d}", f"{h:02d}:{(mnt + 30) % 60:02d}", f"{(h - 2) % 12 + 1:02d}:{mnt:02d}", f"{h:02d}:{(mnt + 15) % 60:02d}", f"{h:02d}:{(60 - mnt) % 60:02d}"]
    return sec(f"\"{d}\" Which time does this sentence show?", zaman[0], zaman[1:], [f"{d} → {zaman[0]}"], r)
