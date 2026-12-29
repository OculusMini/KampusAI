/* =========================================================
   11. Sınıf İngilizce — konu anlatım notları
   Kaynak: MEB 11. sınıf İngilizce öğretim programının 10 ünitesi (Future Jobs … Values and Norms).
   1.34.0'da eklendi: her ünite için iki kazanım (dil işlevi + dil bilgisi), YDT tarzı çözümlü örnekler.
   Üretici: tools/gen9/ (bu dosyayı elle değil, üreticiden düzenleyin).

   Biçim (curriculum-data.js ile aynı):
     ünite   { id, name, outcomes: [...] }
     kazanım { id, code, title, content: { anlatim, ornekler, ozet } }
   ========================================================= */
App.data.content = App.data.content || {};
App.data.content["11/ingilizce"] = [
 {
  "id": "u1",
  "name": {
   "tr": "Unit 1: Future Jobs",
   "en": "Unit 1: Future Jobs"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "U1.1",
    "title": {
     "tr": "Meslekler ve iş tanımları; gerekli nitelikler",
     "en": "Jobs, job descriptions and required qualities"
    },
    "content": {
     "anlatim": "# Vocabulary — Jobs and Workplaces\n\n| English | Türkçe | English | Türkçe |\n|---|---|---|---|\n| software developer | yazılım geliştirici | applicant | başvuran, aday |\n| civil engineer | inşaat mühendisi | requirement | gereklilik |\n| pharmacist | eczacı | qualification | yeterlilik, diploma |\n| flight attendant | kabin memuru | salary / wage | maaş / ücret |\n| architect | mimar | full-time / part-time | tam / yarı zamanlı |\n| vet (veterinarian) | veteriner | shift | vardiya |\n\n# Bir İşi Tanımlamak\n\n- **Görev:** *A pharmacist **prepares** medicine and **gives advice** to patients.* (genel doğru → **Simple Present**)\n- **Gereklilik:** *You **need to / have to** have a university degree.* · *You **must** be patient.*\n- **Gerekli olmayan:** *You **don't have to** work at weekends.* (zorunlu değil) ≠ *You **mustn't** be late.* (yasak)\n- **Nitelik sıfatları:** *hard-working, punctual, creative, reliable, sociable, well-organised, good at maths, fluent in English*\n\n# Yetenek ve Uygunluk Kalıpları\n\n| Kalıp | Örnek |\n|---|---|\n| **be good at + V-ing / isim** | She **is good at solving** problems. |\n| **be capable of + V-ing** | He **is capable of working** under pressure. |\n| **be suitable for** | This job **is suitable for** people who love travelling. |\n| **be interested in + V-ing** | I'**m interested in designing** buildings. |",
     "ornekler": [
      {
       "soru": "Choose the correct option: \"Doctors ___ work at night sometimes, but office workers usually ___.\" (a) must / don't have to (b) mustn't / have to (c) don't have to / must",
       "cozum": "**(a)**: Doktorların bazen gece çalışması **gerekir** (*must/have to*); ofis çalışanlarının ise **gerekmez** (*don't have to*). *mustn't* \"yasak\" anlamı verdiği için uygun değildir."
      },
      {
       "soru": "Complete: \"An architect should be good ___ drawing and capable ___ working in a team.\"",
       "cozum": "**at** / **of** → *good at drawing*, *capable of working*. İki kalıpta da edattan sonra fiil **-ing** alır."
      }
     ],
     "ozet": [
      "Görev tanımı Simple Present ile yapılır.",
      "must/have to: gerekli · don't have to: gerekmez · mustn't: yasak.",
      "be good at / capable of / interested in + V-ing."
     ]
    }
   },
   {
    "id": "k2",
    "code": "U1.2",
    "title": {
     "tr": "Gelecek planları ve tercihler: would like, would rather, prefer",
     "en": "Future plans and preferences: would like, would rather, prefer"
    },
    "content": {
     "anlatim": "# Gelecek Planları\n\n| Yapı | Kullanım | Örnek |\n|---|---|---|\n| **be going to** | Önceden verilmiş karar / plan | I**'m going to** study medicine. |\n| **Present Continuous** | Ayarlanmış (takvime bağlanmış) plan | I**'m starting** my internship next Monday. |\n| **will** | Anlık karar, tahmin | Robots **will** do many jobs in the future. |\n| **plan / hope / intend + to V** | Niyet | I **hope to** become a pilot. |\n\n# Tercih Bildirmek\n\n- **would like to + V:** *I**'d like to** work abroad.* (kibar istek)\n- **would rather + V (yalın) + than + V:** *I**'d rather** work outdoors **than** sit in an office.*\n- **would rather not + V:** *I**'d rather not** work at night.*\n- **prefer + V-ing / isim + to + V-ing / isim:** *I **prefer** teach**ing** **to** sell**ing**.*\n- **would prefer to + V + rather than + V:** *I**'d prefer to** be a vet **rather than** a doctor.*\n\n> **Dikkat:** *would rather*'dan sonra **to gelmez** ve fiil **yalın** hâldedir: ~~I'd rather to work~~ → I'd rather work.",
     "ornekler": [
      {
       "soru": "Choose: \"I'd rather ___ a job with flexible hours.\" (a) to have (b) having (c) have",
       "cozum": "**(c) have** — *would rather* yalın fiil alır."
      },
      {
       "soru": "Rewrite with *prefer*: \"I like designing websites more than repairing computers.\"",
       "cozum": "*I **prefer designing** websites **to repairing** computers.* — *prefer A to B* yapısında iki fiil de **-ing** alır."
      }
     ],
     "ozet": [
      "Plan: be going to; ayarlanmış plan: Present Continuous; tahmin: will.",
      "would rather + yalın fiil (+ than + yalın fiil).",
      "prefer V-ing to V-ing; would prefer to V rather than V."
     ]
    }
   }
  ]
 },
 {
  "id": "u2",
  "name": {
   "tr": "Unit 2: Hobbies and Skills",
   "en": "Unit 2: Hobbies and Skills"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "U2.1",
    "title": {
     "tr": "Beğeni bildirme: gerund ve infinitive",
     "en": "Expressing likes: gerunds and infinitives"
    },
    "content": {
     "anlatim": "# Gerund (V-ing) mi, Infinitive (to V) mu?\n\n| Sonrasında **V-ing** alanlar | Sonrasında **to V** alanlar | İkisini de alanlar |\n|---|---|---|\n| enjoy, mind, avoid, finish, keep, give up, can't stand, practise, suggest | want, decide, hope, plan, learn, agree, refuse, promise, would like | like, love, hate, prefer, start, begin, continue |\n\n- *I **enjoy painting** landscapes.* · *She **decided to join** the chess club.*\n- **Edattan sonra her zaman V-ing:** *I'm keen **on** collect**ing** stamps.* · *He's fond **of** cook**ing**.*\n- **Özne olarak gerund:** ***Reading*** *improves your vocabulary.*\n\n# Anlamı Değişen Fiiller\n\n| Fiil | + to V | + V-ing |\n|---|---|---|\n| **stop** | bir şey yapmak için durmak: *He stopped **to take** a photo.* | bir eylemi bırakmak: *He stopped **taking** photos.* |\n| **remember** | yapmayı hatırlamak (sonra): *Remember **to feed** the cat.* | yaptığını hatırlamak (önce): *I remember **feeding** it.* |\n| **try** | çabalamak: *I tried **to lift** it.* | denemek: *Try **adding** some salt.* |\n\n# Hobi Kelimeleri\n\n*knitting, origami, rock climbing, bird watching, pottery (çömlekçilik), calligraphy, coding, baking, chess, playing an instrument*",
     "ornekler": [
      {
       "soru": "Choose: \"My brother gave up ___ video games and decided ___ the guitar.\" (a) to play / learning (b) playing / to learn (c) playing / learning",
       "cozum": "**(b)**: *give up* ardından **V-ing**, *decide* ardından **to V** gelir."
      },
      {
       "soru": "What is the difference? \"I stopped to talk to her.\" / \"I stopped talking to her.\"",
       "cozum": "İlki: **onunla konuşmak için durdum** (amaç). İkincisi: **onunla konuşmayı bıraktım**."
      }
     ],
     "ozet": [
      "enjoy/avoid/mind/finish + V-ing; want/decide/hope + to V.",
      "Edattan sonra V-ing (keen on, fond of, interested in).",
      "stop/remember/try: to V ve V-ing farklı anlam."
     ]
    }
   },
   {
    "id": "k2",
    "code": "U2.2",
    "title": {
     "tr": "Yetenek: can, could, be able to, manage to",
     "en": "Ability: can, could, be able to, manage to"
    },
    "content": {
     "anlatim": "# Yetenek Kalıpları\n\n| Zaman | Yapı | Örnek |\n|---|---|---|\n| Şimdi | **can / be able to** | I **can** juggle three balls. |\n| Geçmişte genel yetenek | **could** | I **could** swim when I was five. |\n| Geçmişte **tek seferlik başarı** | **was/were able to, managed to** | The fire spread fast but everyone **was able to / managed to** escape. ~~could escape~~ |\n| Gelecek | **will be able to** | You **will be able to** speak fluently after the course. |\n| Present Perfect | **have been able to** | I **haven't been able to** finish my model yet. |\n\n- **Olumsuz tek seferlik durumda *couldn't* kullanılabilir:** *I **couldn't** open the jar.*\n- **be good at / be skilled at / be talented at + V-ing** de yetenek bildirir.\n- **know how to + V:** *Do you **know how to** knit?*\n\n# Yetenek Sorup Cevaplamak\n\n- *Can you play any instruments?* — *Yes, I can play the bağlama, but I can't read notes.*\n- *How well can you ...?* — *Not very well / Quite well / Like a professional!*",
     "ornekler": [
      {
       "soru": "Choose: \"The exam was really hard, but I ___ answer all the questions.\" (a) could (b) managed to (c) can",
       "cozum": "**(b) managed to** — geçmişte **zorluğa rağmen tek seferlik başarı** için *could* değil *managed to / was able to* kullanılır."
      },
      {
       "soru": "Complete with *be able to* in the correct form: \"I've practised a lot, so next year I ___ (play) in the school orchestra.\"",
       "cozum": "*I **will be able to play*** — *can*'in gelecek zaman karşılığı *will be able to*'dur."
      }
     ],
     "ozet": [
      "Genel geçmiş yetenek: could.",
      "Tek seferlik geçmiş başarı: was able to / managed to.",
      "Gelecek: will be able to; Present Perfect: have been able to."
     ]
    }
   }
  ]
 },
 {
  "id": "u3",
  "name": {
   "tr": "Unit 3: Hard Times",
   "en": "Unit 3: Hard Times"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "U3.1",
    "title": {
     "tr": "Past Perfect ve geçmişte olayları sıralamak",
     "en": "Past Perfect and sequencing past events"
    },
    "content": {
     "anlatim": "# Past Perfect (had + V3)\n\nGeçmişteki bir olaydan **daha önce** tamamlanmış eylemi anlatır.\n$$\\text{Özne} + had + V_3$$\n- *When the firefighters arrived, the fire **had** already **destroyed** the house.*\n- *By the time she called, I **had left**.*\n- Olumsuz: *I **hadn't seen** such a storm before.* · Soru: ***Had** they **evacuated** the village?*\n\n# Zaman Bağlaçları\n\n| Bağlaç | Örnek |\n|---|---|\n| **before** | *Before the earthquake hit, they had prepared an emergency kit.* |\n| **after** | *After the flood had gone down, people returned home.* |\n| **by the time** | *By the time help came, the survivors had waited for two days.* |\n| **when** | *When I got to the station, the train had left.* (önce tren gitti) |\n| **as soon as** | *As soon as they had heard the alarm, they ran out.* |\n\n> *When I got there, the train **left**.* → ben vardığım an tren kalktı. *…the train **had left**.* → ben varmadan önce tren gitmişti.\n\n# Zor Zamanlar Kelimeleri\n\n*disaster, earthquake, flood, drought, famine (kıtlık), refugee, rescue, survivor, shelter, epidemic, poverty, injured, homeless*",
     "ornekler": [
      {
       "soru": "Put the verbs in the correct form: \"When the rescue team ___ (find) the climbers, they ___ (be) in the snow for 18 hours.\"",
       "cozum": "*found* / *had been* — bulma olayı geçmişte; karda bekleme ondan **önce** başlayıp sürdü → Past Perfect."
      },
      {
       "soru": "Which sentence means the guests arrived before the dinner was ready? (a) When the guests arrived, we had cooked dinner. (b) When the guests arrived, we cooked dinner.",
       "cozum": "**(b)**: misafirler geldi, **sonra** yemeği pişirdik. (a)'da yemek misafirler gelmeden önce hazırdı."
      }
     ],
     "ozet": [
      "Past Perfect: had + V3, geçmişteki olaydan önceki olay.",
      "by the time / before / after / when ile sıralama.",
      "Afet kelimeleri: survivor, shelter, refugee, famine."
     ]
    }
   },
   {
    "id": "k2",
    "code": "U3.2",
    "title": {
     "tr": "Duygu ve sempati ifade etmek; yardım teklif etmek",
     "en": "Expressing feelings and sympathy; offering help"
    },
    "content": {
     "anlatim": "# Sempati ve Teselli\n\n| Durum | Kalıp |\n|---|---|\n| Kötü haber duyunca | *I'm so sorry to hear that.* · *That's terrible!* · *What a shame!* |\n| Teselli | *Don't worry, everything will be all right.* · *Cheer up!* · *I know how you feel.* |\n| Destek | *If there's anything I can do, just let me know.* |\n\n# Yardım Teklif Etmek ve Cevaplamak\n\n- *Shall I help you carry these boxes?* — *That's very kind of you.*\n- *Would you like me to call someone?* — *No, thanks. I can manage.*\n- *Let me give you a hand.* / *Can I do anything for you?*\n\n# Duygu Sıfatları: -ed ve -ing\n\n| -ed (hisseden kişi) | -ing (hissettiren şey) |\n|---|---|\n| *I was **shocked** by the news.* | *The news was **shocking**.* |\n| *The refugees were **exhausted**.* | *It was an **exhausting** journey.* |\n| *frightened, depressed, relieved, worried* | *frightening, depressing, relieving, worrying* |\n\n**Not:** *worried* sıfatı -ing ile de kullanılır: *worrying news*.",
     "ornekler": [
      {
       "soru": "Choose: \"After the long journey, the children were ___.\" (a) exhausting (b) exhausted",
       "cozum": "**(b) exhausted** — çocuklar yorgunluğu **hissedenler** (-ed)."
      },
      {
       "soru": "Your friend says: \"I failed my driving test again.\" Give an appropriate response.",
       "cozum": "*Oh, I'm sorry to hear that. Don't give up — you'll pass next time. Shall I help you practise?* (sempati + teselli + yardım teklifi)"
      }
     ],
     "ozet": [
      "Sempati: I'm sorry to hear that / What a shame.",
      "Yardım: Shall I…? Would you like me to…?",
      "-ed hisseden, -ing hissettiren."
     ]
    }
   }
  ]
 },
 {
  "id": "u4",
  "name": {
   "tr": "Unit 4: What a Life",
   "en": "Unit 4: What a Life"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "U4.1",
    "title": {
     "tr": "Biyografi okuma ve yazma; Simple Past ve Past Continuous",
     "en": "Reading and writing biographies; Simple Past and Past Continuous"
    },
    "content": {
     "anlatim": "# Biyografinin Yapısı\n\n1. **Doğum ve aile:** *Aziz Sancar **was born** in Savur, Mardin, **in** 1946.*\n2. **Eğitim:** *He **graduated from** Istanbul University Faculty of Medicine.*\n3. **Kariyer ve başarılar:** *He **was awarded** the Nobel Prize in Chemistry **in** 2015.*\n4. **Kişisel hayat ve miras:** *He **donated** his Nobel medal to Atatürk's Mausoleum (Anıtkabir).*\n\n# Simple Past × Past Continuous\n\n| Simple Past | Past Continuous |\n|---|---|\n| Tamamlanmış eylem: *She **wrote** her first novel at 20.* | Geçmişte belli anda süren eylem: *At 8 p.m. he **was working** in the lab.* |\n| Arka arkaya olaylar: *He **opened** the door and **saw** the letter.* | Yarıda kesilen eylem: *While she **was studying**, the phone **rang**.* |\n\n- **when** + kısa eylem (Simple Past), **while** + uzun eylem (Past Continuous).\n- *While I was walking home, I **met** an old friend.*\n\n# Biyografi Kelimeleri\n\n*be born, grow up, raise, move to, graduate from, get married, retire, pass away, achieve, invent, discover, be awarded, inspire*",
     "ornekler": [
      {
       "soru": "Complete: \"While Marie Curie ___ (work) with radioactive materials, she ___ (discover) polonium.\"",
       "cozum": "*was working* / *discovered* — uzun süren arka plan eylemi (Past Continuous) ve o sırada gerçekleşen tek olay (Simple Past)."
      },
      {
       "soru": "Order the biography parts: (A) She won a gold medal in 2020. (B) She was born in Ankara in 2000. (C) She started archery at the age of 12.",
       "cozum": "**B → C → A** — doğum, başlangıç/eğitim, başarı (kronolojik sıra)."
      }
     ],
     "ozet": [
      "Biyografi: doğum → eğitim → kariyer → miras.",
      "while + Past Continuous, when + Simple Past.",
      "be born / grow up / graduate from / be awarded."
     ]
    }
   },
   {
    "id": "k2",
    "code": "U4.2",
    "title": {
     "tr": "Geçmişte hayal kurmak ve pişmanlık: should have, could have",
     "en": "Regrets and alternatives in the past: should have, could have"
    },
    "content": {
     "anlatim": "# Geçmişe Yönelik Modallar (modal + have + V3)\n\n| Yapı | Anlam | Örnek |\n|---|---|---|\n| **should have + V3** | Yapmalıydı (ama yapmadı) — pişmanlık/eleştiri | *I **should have studied** harder.* |\n| **shouldn't have + V3** | Yapmamalıydı (ama yaptı) | *You **shouldn't have shouted** at him.* |\n| **could have + V3** | Yapabilirdi (fırsat vardı, yapmadı) | *She **could have become** a doctor, but she chose music.* |\n| **must have + V3** | Kesin çıkarım (yapmış olmalı) | *He **must have left** early; his car isn't here.* |\n| **can't have + V3** | Kesin olumsuz çıkarım | *She **can't have finished** already!* |\n| **might/may have + V3** | Olasılık (yapmış olabilir) | *They **might have missed** the bus.* |\n\n# Kullanım İpuçları\n\n- Pişmanlık dilerken: *I wish I had…* = *I should have…*: *I wish I **had listened** to my teacher.*\n- Ünlülerin hayatlarını yorumlarken: *If he hadn't failed at first, he **might not have** tried so hard.*",
     "ornekler": [
      {
       "soru": "Choose: \"The lights are off. They ___ to bed.\" (a) should have gone (b) must have gone (c) can't have gone",
       "cozum": "**(b) must have gone** — ışıkların kapalı olmasından **güçlü çıkarım**."
      },
      {
       "soru": "Express regret: \"I didn't take an umbrella and got wet.\"",
       "cozum": "*I **should have taken** an umbrella.* (ya da *I wish I had taken an umbrella.*)"
      }
     ],
     "ozet": [
      "should have V3: pişmanlık/eleştiri.",
      "could have V3: değerlendirilmemiş fırsat.",
      "must have V3 kesin, might have V3 olası, can't have V3 imkânsız."
     ]
    }
   }
  ]
 },
 {
  "id": "u5",
  "name": {
   "tr": "Unit 5: Back to the Past",
   "en": "Unit 5: Back to the Past"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "U5.1",
    "title": {
     "tr": "Geçmiş alışkanlıklar: used to, would, be/get used to",
     "en": "Past habits: used to, would, be/get used to"
    },
    "content": {
     "anlatim": "# used to + V\n\nGeçmişte olup **artık olmayan** alışkanlık ya da durum.\n- *People **used to** write letters; now they send messages.*\n- Olumsuz: *I **didn't use to** like vegetables.* · Soru: ***Did** you **use to** play marbles?*\n\n# would + V (geçmiş alışkanlık)\n\nYalnızca **tekrarlanan eylemler** için; durum fiilleriyle (be, have, know, like) **kullanılmaz**.\n- *Every summer we **would** visit our grandparents in the village.* ✔\n- ~~*I would have a bicycle.*~~ → *I **used to** have a bicycle.* (sahiplik = durum)\n\n# be used to / get used to + V-ing / isim\n\n| Yapı | Anlam | Örnek |\n|---|---|---|\n| **be used to + V-ing** | Alışkın olmak | *I'**m used to getting** up early.* |\n| **get used to + V-ing** | Alışmak (süreç) | *She is **getting used to living** in a big city.* |\n| **used to + V** | Eskiden yapardı | *I **used to get** up late.* |\n\n# Geçmişi Anlatan Kelimeler\n\n*cassette player, black-and-white TV, telegram, typewriter, marbles (bilye), hopscotch (seksek), street vendor, nostalgia*",
     "ornekler": [
      {
       "soru": "Choose: \"When I was a child, I ___ have long hair.\" (a) would (b) used to (c) am used to",
       "cozum": "**(b) used to** — *have* (sahiplik) bir **durum** fiilidir; *would* durum fiilleriyle kullanılmaz."
      },
      {
       "soru": "Explain: \"I used to drive on the left.\" vs \"I'm used to driving on the left.\"",
       "cozum": "İlki: **eskiden** solda araba sürerdim (artık değil). İkincisi: solda araba sürmeye **alışkınım**."
      }
     ],
     "ozet": [
      "used to + V: eskiden (artık değil).",
      "would + V: yalnızca tekrarlanan eylem; durum fiiliyle olmaz.",
      "be/get used to + V-ing: alışkın olmak / alışmak."
     ]
    }
   },
   {
    "id": "k2",
    "code": "U5.2",
    "title": {
     "tr": "Dilek kipleri: I wish / If only",
     "en": "Wishes: I wish / If only"
    },
    "content": {
     "anlatim": "# Şimdiye Yönelik Dilek (gerçek dışı)\n\n$$\\text{I wish / If only} + \\text{Simple Past}$$\n- *I **wish** I **had** a time machine.* (yok)\n- *I **wish** I **were** taller.* (resmî dilde *were* tüm öznelerle)\n- *I wish I **could** speak Japanese.*\n\n# Geçmişe Yönelik Dilek (pişmanlık)\n\n$$\\text{I wish / If only} + \\text{Past Perfect}$$\n- *I **wish** I **had visited** my grandfather more often.* (ziyaret etmedim)\n- *If only we **hadn't sold** the old house!*\n\n# Başkasının Davranışından Şikâyet\n\n$$\\text{I wish} + \\text{özne} + would + V$$\n- *I **wish** you **would stop** interrupting me.*\n- Kendimiz için *would* kullanılmaz: ~~I wish I would~~ → *I wish I could…*\n\n| Dilek | Gerçek durum |\n|---|---|\n| I wish I knew the answer. | I don't know the answer. |\n| I wish I had known the answer. | I didn't know the answer. |",
     "ornekler": [
      {
       "soru": "Make a wish: \"I can't remember my childhood friend's address.\"",
       "cozum": "*I wish I **could remember** my childhood friend's address.*"
      },
      {
       "soru": "Choose: \"I failed the exam. I wish I ___ more.\" (a) studied (b) had studied (c) would study",
       "cozum": "**(b) had studied** — geçmişte olmuş bir duruma pişmanlık → Past Perfect."
      }
     ],
     "ozet": [
      "wish + Simple Past: şimdiki gerçek dışı durum.",
      "wish + Past Perfect: geçmiş pişmanlık.",
      "wish + someone + would: başkasından şikâyet."
     ]
    }
   }
  ]
 },
 {
  "id": "u6",
  "name": {
   "tr": "Unit 6: Open Your Heart",
   "en": "Unit 6: Open Your Heart"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "U6.1",
    "title": {
     "tr": "Özür dileme, mazeret bildirme ve kabul etme",
     "en": "Apologising, making excuses and accepting apologies"
    },
    "content": {
     "anlatim": "# Özür Dilemek\n\n| Resmiyet | Kalıp |\n|---|---|\n| Gündelik | *Sorry!* · *My bad.* · *Oops, sorry about that.* |\n| Nötr | *I'm really sorry for being late.* · *I apologise for the noise.* |\n| Resmî | *Please accept my apologies.* · *I'd like to apologise for the inconvenience.* |\n\n- **apologise (to someone) for + V-ing / isim:** *I apologise **to** you **for** forgetting your birthday.*\n- **be sorry for/about + V-ing:** *I'm sorry **for** breaking your mug.*\n\n# Mazeret Bildirmek\n\n- *I'm sorry I'm late. **The traffic was terrible.***\n- *I didn't mean to hurt you.* · *It was an accident.* · *I had no choice.*\n- *I'll make it up to you.* (Telafi edeceğim.)\n\n# Özrü Kabul Etmek / Reddetmek\n\n| Kabul | Reddetme |\n|---|---|\n| *That's all right.* · *Never mind.* · *No problem.* · *Don't worry about it.* · *Apology accepted.* | *That's not good enough.* · *You should have told me earlier.* |\n\n# Duygu Kelimeleri\n\n*grateful, upset, offended, embarrassed, forgive, regret, misunderstanding, trust, honest, sincere*",
     "ornekler": [
      {
       "soru": "Complete: \"I apologise ___ the delay ___ your order.\"",
       "cozum": "*for* / *in* (ya da *with*) → *I apologise **for** the delay **in** your order.* — *apologise for + isim*."
      },
      {
       "soru": "Your friend apologises for losing your book. Respond politely and accept the apology.",
       "cozum": "*Never mind, it's not a big deal. Don't worry about it — I can buy another one.*"
      }
     ],
     "ozet": [
      "apologise (to sb) for + V-ing.",
      "Mazeret: I didn't mean to… / It was an accident.",
      "Kabul: Never mind / That's all right."
     ]
    }
   },
   {
    "id": "k2",
    "code": "U6.2",
    "title": {
     "tr": "Duyguları ifade etme ve tavsiye: should, ought to, had better",
     "en": "Expressing feelings and giving advice: should, ought to, had better"
    },
    "content": {
     "anlatim": "# Tavsiye Kalıpları\n\n| Yapı | Güç | Örnek |\n|---|---|---|\n| **should / ought to + V** | Genel tavsiye | *You **should** talk to her.* · *You **ought to** apologise.* |\n| **had better + V** | Güçlü tavsiye/uyarı (yapmazsan kötü sonuç) | *You'**d better** tell the truth, or she'll be angry.* |\n| **If I were you, I would…** | Kendini onun yerine koyma | ***If I were you, I'd** call him.* |\n| **Why don't you…? / How about + V-ing?** | Öneri | ***Why don't you** write her a letter?* |\n\n- Olumsuz: *You **shouldn't** keep it to yourself.* · *You'**d better not** be late.* (~~hadn't better~~)\n- *had better* geçmiş anlam taşımaz; **şimdi/gelecek** içindir.\n\n# Duyguları Paylaşmak\n\n- *I feel **hurt / lonely / disappointed / anxious** because…*\n- *It makes me **feel** + sıfat*: *It makes me feel nervous when people stare at me.*\n- *I can't help + V-ing:* *I **can't help thinking** about it.* (elimde değil)",
     "ornekler": [
      {
       "soru": "Choose: \"It's going to rain. You ___ take an umbrella.\" (a) had better (b) had better not (c) ought",
       "cozum": "**(a) had better** — yağmur yaklaşırken güçlü tavsiye. *ought* tek başına değil *ought to* olarak kullanılır."
      },
      {
       "soru": "Give advice to a friend who feels lonely at a new school using *If I were you*.",
       "cozum": "*If I were you, I would join a club so that I could meet new people.*"
      }
     ],
     "ozet": [
      "should / ought to: tavsiye; had better: güçlü uyarı.",
      "Olumsuz: had better not + V.",
      "If I were you, I'd… / Why don't you…?"
     ]
    }
   }
  ]
 },
 {
  "id": "u7",
  "name": {
   "tr": "Unit 7: Facts about Turkey",
   "en": "Unit 7: Facts about Turkey"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "U7.1",
    "title": {
     "tr": "Edilgen yapı (Passive Voice): geniş ve geçmiş zaman",
     "en": "The passive voice: present and past"
    },
    "content": {
     "anlatim": "# Edilgen Yapı\n\nEylemi **kimin yaptığı** önemli değilse ya da bilinmiyorsa, **eylemin kendisi / etkilenen** öne alınır.\n$$\\text{Nesne} + be + V_3 \\;(+\\; by \\;\\text{yapan})$$\n\n| Zaman | Etken | Edilgen |\n|---|---|---|\n| Simple Present | They **grow** hazelnuts in Giresun. | Hazelnuts **are grown** in Giresun. |\n| Simple Past | Mimar Sinan **built** the Selimiye Mosque. | The Selimiye Mosque **was built** by Mimar Sinan. |\n| Present Perfect | They **have restored** the bridge. | The bridge **has been restored**. |\n| Modal | You **can see** Mount Ağrı from here. | Mount Ağrı **can be seen** from here. |\n\n- **by** yalnızca yapan önemliyse eklenir: *Göbeklitepe **was discovered** in 1963 / **was excavated by** Klaus Schmidt.*\n- Durum fiilleri ve nesnesiz fiiller (arrive, happen) edilgen yapılmaz.\n\n# Türkiye Kelimeleri\n\n*heritage site (miras alanı), landmark, cuisine, festival, carpet weaving, ancient city, ruins, fairy chimneys (peri bacaları), thermal springs, export*",
     "ornekler": [
      {
       "soru": "Make passive: \"People visit Cappadocia by hot-air balloon.\"",
       "cozum": "*Cappadocia **is visited** by hot-air balloon.* (yapan \"people\" önemsiz olduğu için *by people* atılır)"
      },
      {
       "soru": "Choose: \"The Hagia Sophia ___ in the 6th century.\" (a) built (b) was built (c) is built",
       "cozum": "**(b) was built** — yapı inşa edilmiştir (edilgen), olay geçmişte."
      }
     ],
     "ozet": [
      "Edilgen: be + V3; yapan önemsizse by atılır.",
      "is/are V3 (geniş), was/were V3 (geçmiş), has been V3, can be V3.",
      "Nesnesiz fiiller (happen, arrive) edilgen olmaz."
     ]
    }
   },
   {
    "id": "k2",
    "code": "U7.2",
    "title": {
     "tr": "Yer tanıtma ve bilgi verme; turist rehberi dili",
     "en": "Describing places and giving information; tour guide language"
    },
    "content": {
     "anlatim": "# Bir Yeri Tanıtmak\n\n- **Konum:** *Safranbolu **is located in** the Black Sea Region / **is situated** near Karabük.*\n- **Ünlü olduğu şey:** *It **is famous for** its Ottoman houses.* · *It **is known as** \"the city of saffron\".*\n- **Tarih:** *The town **dates back to** the 13th century.* · *It **was declared** a UNESCO World Heritage Site in 1994.*\n- **Öneri:** *You **shouldn't miss** the old bazaar.* · *It's **worth visiting** in autumn.* (**worth + V-ing**)\n\n# Sayılar ve Karşılaştırma\n\n- *Türkiye **is surrounded by** seas on three sides.*\n- *Lake Van is **the largest** lake in Türkiye.*\n- *Mount Ağrı (5,137 m) is **higher than** any other mountain in the country.*\n- *Over 50 million tourists **visit** Türkiye **every year**.*\n\n# Bilgi Sorma\n\n- *What is … famous for?* · *When was it built?* · *How far is it from …?* · *Is it worth visiting?*\n\n| Kalıp | Anlam |\n|---|---|\n| be famous for | ile ünlü olmak |\n| be home to | -e ev sahipliği yapmak |\n| be worth + V-ing | -meye değer |\n| date back to | -e uzanmak (tarih) |",
     "ornekler": [
      {
       "soru": "Complete: \"Pamukkale is famous ___ its white travertines and is worth ___ (visit).\"",
       "cozum": "*for* / *visiting* — *be famous for*, *be worth + V-ing*."
      },
      {
       "soru": "Write one sentence introducing Ephesus with *date back to* and *be home to*.",
       "cozum": "*Ephesus **dates back to** the 10th century BC and **is home to** the Library of Celsus.*"
      }
     ],
     "ozet": [
      "be located in / be famous for / be known as.",
      "date back to, be declared, be home to.",
      "be worth + V-ing."
     ]
    }
   }
  ]
 },
 {
  "id": "u8",
  "name": {
   "tr": "Unit 8: Sports",
   "en": "Unit 8: Sports"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "U8.1",
    "title": {
     "tr": "Spor kuralları: zorunluluk, izin ve yasak",
     "en": "Rules in sports: obligation, permission and prohibition"
    },
    "content": {
     "anlatim": "# Kural Bildiren Yapılar\n\n| Anlam | Yapı | Örnek |\n|---|---|---|\n| Zorunluluk | **must, have to, be required to** | *Players **have to** wear shin guards.* |\n| Gereksizlik | **don't have to, needn't** | *You **don't have to** be tall to play volleyball well.* |\n| İzin | **can, be allowed to, be permitted to** | *In rugby, you **are allowed to** carry the ball.* |\n| Yasak | **can't, mustn't, be not allowed to** | *Football players **are not allowed to** touch the ball with their hands.* |\n| Beklenti | **be supposed to** | *You **are supposed to** shake hands after the match.* |\n\n# Spor Fiilleri: play / go / do\n\n| play (top ve rakip) | go (-ing ile biten) | do (bireysel, dövüş sporları) |\n|---|---|---|\n| football, chess, tennis | swimming, skiing, cycling | judo, karate, gymnastics, yoga |\n\n# Ekstrem Sporlar\n\n*paragliding, bungee jumping, rafting, rock climbing, scuba diving, skydiving* — *equipment, helmet, harness, risky, adrenaline, referee, opponent, tournament, penalty*",
     "ornekler": [
      {
       "soru": "Choose: \"In basketball, you ___ run with the ball without dribbling.\" (a) are allowed to (b) aren't allowed to (c) don't have to",
       "cozum": "**(b) aren't allowed to** — top sürmeden koşmak (*travelling*) kural gereği **yasaktır**."
      },
      {
       "soru": "Complete with play, go or do: \"She ___ karate on Mondays and ___ cycling at weekends.\"",
       "cozum": "*does* / *goes* — dövüş sporu **do**, -ing ile biten etkinlik **go**."
      }
     ],
     "ozet": [
      "must/have to zorunlu; be allowed to izin; not allowed to yasak.",
      "be supposed to: beklenen davranış.",
      "play top oyunları, go -ing etkinlikleri, do bireysel sporlar."
     ]
    }
   },
   {
    "id": "k2",
    "code": "U8.2",
    "title": {
     "tr": "Dolaylı anlatım (Reported Speech): ifadeler ve sorular",
     "en": "Reported speech: statements and questions"
    },
    "content": {
     "anlatim": "# İfadeleri Aktarmak\n\nAktarma fiili geçmişse (**said, told**) zaman **bir derece geriye** kayar.\n| Doğrudan | Dolaylı |\n|---|---|\n| \"I **am** tired.\" | He said (that) he **was** tired. |\n| \"We **won** the match.\" | They said they **had won** the match. |\n| \"I **will** train harder.\" | She said she **would** train harder. |\n| \"I **can** swim.\" | He said he **could** swim. |\n\n- **say** + (that) · **tell + kişi** + (that): *He **told me** that he was tired.*\n- Zaman/yer kelimeleri: *now → then, today → that day, tomorrow → the next day, here → there, this → that*\n\n# Soruları Aktarmak\n\n- **Evet/hayır sorusu → if / whether:** \"Are you ready?\" → *The coach asked **if** we **were** ready.*\n- **Wh- sorusu → soru kelimesi + düz cümle:** \"Where **do you** train?\" → *She asked me where **I trained**.* (~~where did I train~~)\n\n# Emir ve Rica\n\n- \"Run faster!\" → *The coach **told** us **to run** faster.*\n- \"Don't give up.\" → *He told me **not to give up**.*",
     "ornekler": [
      {
       "soru": "Report: The referee said, \"You can't play in this match.\"",
       "cozum": "*The referee said (that) I **couldn't play** in **that** match.*"
      },
      {
       "soru": "Report: \"When did you start running?\" she asked me.",
       "cozum": "*She asked me **when I had started** running.* — soru sırası bozulur, Simple Past → Past Perfect."
      }
     ],
     "ozet": [
      "say (that) / tell + kişi; zaman bir derece geri.",
      "Evet/hayır sorusu → if/whether; wh- soru → düz cümle sırası.",
      "Emir → told sb (not) to V."
     ]
    }
   }
  ]
 },
 {
  "id": "u9",
  "name": {
   "tr": "Unit 9: My Friends",
   "en": "Unit 9: My Friends"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "U9.1",
    "title": {
     "tr": "Kişilik sıfatları ve insanları betimlemek",
     "en": "Personality adjectives and describing people"
    },
    "content": {
     "anlatim": "# Kişilik Sıfatları\n\n| Olumlu | Olumsuz |\n|---|---|\n| reliable (güvenilir), generous (cömert), easy-going (uysal), considerate (düşünceli), loyal (sadık), outgoing (dışa dönük), sincere (içten) | selfish (bencil), bossy (otoriter), mean (cimri/kaba), arrogant (kibirli), stubborn (inatçı), moody (huysuz), jealous (kıskanç) |\n\n# Görünüş × Kişilik\n\n- **What is she like?** → kişilik: *She's kind and funny.*\n- **What does she look like?** → görünüş: *She's tall with curly hair.*\n- **What does she like?** → sevdikleri: *She likes reading.*\n\n# Betimlemeyi Güçlendirmek\n\n- **Derece zarfları:** *quite, rather, really, extremely, a bit* (olumsuzla): *He's **a bit** stubborn.*\n- **Örnekle desteklemek:** *She's very generous — she always shares her lunch with others.*\n- **Fiil kalıpları:** *get on well with* (iyi geçinmek), *fall out with* (bozuşmak), *count on* (güvenmek), *look up to* (örnek almak), *make up* (barışmak)",
     "ornekler": [
      {
       "soru": "Choose the correct question for the answer \"He's tall and has a beard.\" (a) What is he like? (b) What does he look like? (c) What does he like?",
       "cozum": "**(b)** — cevap **dış görünüşü** anlatıyor."
      },
      {
       "soru": "Which phrasal verb fits? \"Ali and I had an argument, but we ___ the next day.\" (a) fell out (b) made up (c) looked up to",
       "cozum": "**(b) made up** — tartıştıktan sonra **barıştık**."
      }
     ],
     "ozet": [
      "What is he like? kişilik · What does he look like? görünüş.",
      "reliable, generous, loyal ↔ selfish, bossy, stubborn.",
      "get on with, fall out with, make up, count on."
     ]
    }
   },
   {
    "id": "k2",
    "code": "U9.2",
    "title": {
     "tr": "Sıfat cümlecikleri: who, which, that, whose, where",
     "en": "Relative clauses: who, which, that, whose, where"
    },
    "content": {
     "anlatim": "# İlgi Zamirleri\n\n| Zamir | Neyi niteler | Örnek |\n|---|---|---|\n| **who** | İnsan | *A loyal friend is someone **who** never lets you down.* |\n| **which** | Nesne/hayvan | *This is the book **which** my friend gave me.* |\n| **that** | İnsan ya da nesne (yalnızca tanımlayıcı) | *The girl **that** sits next to me is from İzmir.* |\n| **whose** | Sahiplik | *I have a friend **whose** father is a pilot.* |\n| **where** | Yer | *This is the café **where** we first met.* |\n| **when** | Zaman | *I remember the day **when** we became friends.* |\n\n# Tanımlayıcı × Tanımlayıcı Olmayan\n\n| Tanımlayıcı (defining) | Tanımlayıcı olmayan (non-defining) |\n|---|---|\n| Hangi kişi/şey olduğunu belirler; **virgül yok** | Ek bilgi verir; **virgülle ayrılır** |\n| *The friend **who lives in Paris** is visiting me.* | *My best friend, **who lives in Paris**, is visiting me.* |\n| **that** kullanılabilir | **that kullanılmaz** |\n\n- Zamir **nesne** ise tanımlayıcı cümlede atılabilir: *The film (that) we watched was great.*",
     "ornekler": [
      {
       "soru": "Combine: \"I have a friend. Her mother is a famous singer.\"",
       "cozum": "*I have a friend **whose** mother is a famous singer.* — sahiplik → **whose**."
      },
      {
       "soru": "Find the mistake: \"My brother, that is a doctor, works in Ankara.\"",
       "cozum": "Tanımlayıcı olmayan cümlede **that kullanılmaz** → *My brother, **who** is a doctor, works in Ankara.*"
      }
     ],
     "ozet": [
      "who insan, which nesne, whose sahiplik, where yer.",
      "Virgüllü (non-defining) cümlede that kullanılmaz.",
      "Nesne konumundaki zamir tanımlayıcı cümlede atılabilir."
     ]
    }
   }
  ]
 },
 {
  "id": "u10",
  "name": {
   "tr": "Unit 10: Values and Norms",
   "en": "Unit 10: Values and Norms"
  },
  "outcomes": [
   {
    "id": "k1",
    "code": "U10.1",
    "title": {
     "tr": "Görüş bildirme, katılma ve katılmama",
     "en": "Expressing opinions, agreeing and disagreeing"
    },
    "content": {
     "anlatim": "# Görüş Bildirmek\n\n- *In my opinion / In my view, …* · *I think / believe / feel that …*\n- *As far as I'm concerned, …* · *It seems to me that …* · *Personally, …*\n\n# Katılmak / Katılmamak\n\n| Tam katılma | Kısmen katılma | Katılmama |\n|---|---|---|\n| *I totally agree.* · *Exactly!* · *That's a good point.* | *You may be right, but…* · *I agree up to a point.* · *That's true, however…* | *I'm afraid I disagree.* · *I don't think so.* · *I see your point, but…* |\n\n# Gerekçelendirme ve Bağlaçlar\n\n- **Neden:** *because, since, as, due to + isim*\n- **Karşıtlık:** *however, on the other hand, although + cümle, despite + isim/V-ing*\n- **Ekleme:** *moreover, furthermore, in addition, besides*\n- **Sonuç:** *therefore, so, as a result*\n\n**Örnek tartışma:** *In my opinion, respecting elders is an important value **because** it keeps families together. **However**, young people's ideas should **also** be listened to.*",
     "ornekler": [
      {
       "soru": "Choose: \"___ the rain, the festival went on.\" (a) Although (b) Despite (c) However",
       "cozum": "**(b) Despite** — ardından **isim** (*the rain*) geldiği için *despite*. *Although* cümle alır: *Although it rained, …*"
      },
      {
       "soru": "Politely disagree with: \"Social media is the best way to learn about other cultures.\"",
       "cozum": "*I see your point, but I'm afraid I disagree. Travelling and meeting people face to face teaches us much more.*"
      }
     ],
     "ozet": [
      "Görüş: In my opinion / As far as I'm concerned.",
      "Kısmi katılma: I agree up to a point / You may be right, but…",
      "although + cümle, despite + isim/V-ing."
     ]
    }
   },
   {
    "id": "k2",
    "code": "U10.2",
    "title": {
     "tr": "Toplumsal normlar: be supposed to, be expected to, be allowed to",
     "en": "Social norms: be supposed to, be expected to, be allowed to"
    },
    "content": {
     "anlatim": "# Beklenti ve Kurallar\n\n| Yapı | Anlam | Örnek |\n|---|---|---|\n| **be supposed to + V** | Toplumca beklenen (çoğu zaman yapılmayan) | *You **are supposed to** take off your shoes when you enter a Turkish home.* |\n| **be expected to + V** | Beklenmek (daha resmî) | *Guests **are expected to** arrive on time.* |\n| **be allowed to / be permitted to** | İzin verilmek | *In some countries, you **are allowed to** tip waiters.* |\n| **It is considered + sıfat + to V** | … sayılır | *It **is considered rude to** point at people.* |\n| **It is customary to + V** | Gelenektir | *It **is customary to** kiss elders' hands during Bayram.* |\n\n- Geçmiş: *I **was supposed to** call him, but I forgot.* (beklenen ama yapılmayan)\n\n# Değerler Kelimeleri\n\n*respect, tolerance, hospitality (misafirperverlik), honesty, solidarity (dayanışma), generosity, custom, tradition, manners, etiquette, taboo, superstition*\n\n# Kültürler Arası Karşılaştırma\n\n*In Japan people bow, **whereas** in Türkiye people usually shake hands.* (**whereas / while**: karşılaştırma)",
     "ornekler": [
      {
       "soru": "Complete: \"You ___ (supposed / be) to bring a small gift when you visit someone for the first time.\"",
       "cozum": "*You **are supposed to** bring a small gift…* — toplumsal **beklenti**."
      },
      {
       "soru": "What does this mean? \"I was supposed to meet Ali at five.\"",
       "cozum": "Ali ile saat beşte **buluşmam gerekiyordu** (planlanmıştı) — ama büyük ihtimalle **buluşmadım**."
      }
     ],
     "ozet": [
      "be supposed to: toplumsal beklenti; was supposed to: yapılmamış plan.",
      "It is considered rude/polite to V.",
      "whereas/while: kültürleri karşılaştırma."
     ]
    }
   }
  ]
 }
];
/* KAMPUSAI GENISLETME — tools/apply-genisletme.mjs ile üretildi; kaynak: curriculum/genisletme */
(function(){var A=[{"c":"11/ingilizce","u":"t1","n":{"tr":"1. Tema: School Life & Education","en":"Theme 1: School Life & Education"},"b":1},{"c":"11/ingilizce","u":"t1","o":"k1","k":"ENG.11.1","t":{"tr":"Okul türlerini ve eğitim sistemlerini karşılaştırma","en":"Comparing schools and education systems"},"m":"## Okul Türleri ve Temel Kelimeler\nBir okulu anlatırken üç soruya cevap ver: *What type is it? What does it offer? How demanding is it?* Meslek lisesi **vocational high school**, fen lisesi **science high school**, devlet okulu **state school**, özel okul **private school** olur. **Compulsory** \"zorunlu\", **facilities** \"olanaklar\", **fee** \"ücret\", **curriculum** \"öğretim programı\" demektir.\n## Karşılaştırma Kalıpları\n- **-er than / more … than:** *Vocational schools are **more practical than** academic ones.*\n- **as … as / not as … as:** *Our lab is **not as well-equipped as** theirs.*\n- **the -est / the most:** *This is **the most competitive** school in the city.*\n- Farkı ölçmek için **much, far, a bit, slightly** kullanılır: *much stricter, slightly longer*.\n\nZıtlık kurarken **while / whereas** iki cümleyi bağlar: *Finnish pupils start school at seven, **whereas** pupils in England start at five.* **Differ from** ve **be similar to** edatlarıyla öğrenilir.\n## Sık Yapılan Hatalar\n*more better* yanlıştır; **better** zaten karşılaştırma biçimidir. *Different than* günlük dilde duyulsa da sınavda **different from** kullan. *Education* sayılamaz: *an education system* doğru, *many educations* yanlıştır.","q":[{"soru":"Boşluğu doldur: *Our new school is ______ (flexible) than the old one, but it isn't as ______ (big) as yours.*","cozum":"**more flexible** ve **big**. İlk boşlukta \"than\" olduğu için karşılaştırma biçimi, ikinci boşlukta \"as … as\" arasında sıfatın yalın hâli gelir."},{"soru":"İki cümleyi *whereas* ile birleştir: *State schools are free. Private schools charge a fee.*","cozum":"*State schools are free, **whereas** private schools charge a fee.* \"Whereas\" cümle ortasındaysa önüne virgül konur."}],"s":["*than* varsa karşılaştırma biçimi, *as…as* arasında yalın sıfat kullanılır.","*whereas / while* iki sistemi tek cümlede karşılaştırır.","*different from*, *similar to*, *the same as* kalıpları edatlarıyla ezberlenir."],"g":[{"h":"Okul Türleri ve Temel Kelimeler","s":"karsi | Okul türleri: üç soruda karşılaştırma | State school / Vocational school ; Fee: free / free ; Focus: academic subjects / practical training ; Typical outcome: university entrance / a job or a related degree"}]},{"c":"11/ingilizce","u":"t1","o":"k2","k":"ENG.11.1","t":{"tr":"Ulusal günler ve kutlamalar","en":"National days and celebrations"},"m":"## Ulusal Günleri Tanıtmak\nBir ulusal günü tanıtırken tarih, neden ve etkinlik sırasını izle. *Republic Day is celebrated **on** 29 October. It **marks** the foundation of the Republic of Türkiye in 1923. People hang flags, attend parades and watch fireworks.*\n## Dil Yapısı: Edilgen Çatı ve Edatlar\nKutlamalarda yapan kişi önemli olmadığı için **edilgen (passive)** sık kullanılır: *is held, is celebrated, are decorated, was founded*. Gün ve tarihten önce **on**, ay ve yıldan önce **in**, saatten önce **at** gelir: *on 19 May, in 1919, at 9.05*.\n\n**Commemorate** \"anmak\", **celebrate** \"kutlamak\" demektir. 10 Kasım için *celebrate* değil, **commemorate** kullanılır: *We commemorate Atatürk on 10 November.*","q":[{"soru":"Edilgen yap: *The school organises a ceremony every year.*","cozum":"*A ceremony **is organised** (by the school) every year.* Nesne başa geçer, \"to be\" zamana uyar, fiilin 3. hâli gelir."},{"soru":"Uygun edatı yaz: *The War of Independence started ___ 1919 and the Republic was proclaimed ___ 29 October 1923.*","cozum":"**in** 1919 (yalnız yıl) ve **on** 29 October 1923 (tam tarih)."}],"s":["Tam tarih ve gün **on**, ay ve yıl **in** alır.","Tören ve kutlama anlatımında edilgen çatı doğaldır: *is held, is celebrated*.","Yas günleri için *commemorate*, bayramlar için *celebrate* kullanılır."],"g":[{"h":"Ulusal Günleri Tanıtmak","s":"zaman | National days in Türkiye | 23 April: National Sovereignty and Children's Day ; 19 May: Commemoration of Atatürk, Youth and Sports Day ; 15 July: Democracy and National Unity Day ; 30 August: Victory Day ; 29 October: Republic Day"}]},{"c":"11/ingilizce","u":"t2","n":{"tr":"2. Tema: Classroom Life & Learning","en":"Theme 2: Classroom Life & Learning"},"b":1},{"c":"11/ingilizce","u":"t2","o":"k1","k":"ENG.11.2","t":{"tr":"Öğrenme etkinlikleri ve öğrenme biçimleri","en":"Learning activities and preferences"},"m":"## Öğrenme Etkinliklerini Konuşmak\nSınıfta **workshop, drill, group project, presentation, session** gibi etkinlikler yapılır. Etkinliğin etkisini anlatan fiiller: **encourage, enable, promote, restrict**.\n- **enable / encourage + kişi + to V:** *Group work **encourages students to share** ideas.*\n- **help + kişi + (to) V:** *Flashcards **help me remember** new words.*\n- **make / let + kişi + V (yalın):** *Drills **make me feel** bored.*\n## Tercih Bildirmek\n*I prefer **working** in groups **to working** alone.* — *I **would rather work** alone **than work** in a group.* — *I **tend to** learn better by doing.* \"Prefer\"den sonra **to**, \"would rather\"dan sonra **than** gelir; ikisini karıştırmak en sık yapılan hatadır.\n\nÖğrenme biçimleri kesin kutular değildir: aynı kişi haritayı bakarak, telaffuzu dinleyerek daha iyi öğrenebilir. Bu yüzden *I am a visual learner* yerine *Diagrams help me with maps* demek daha doğru bir anlatımdır.","q":[{"soru":"Doğru biçimi yaz: *Projects enable students ______ (develop) teamwork, and they make lessons ______ (be) more fun.*","cozum":"**to develop** ve **be**. *Enable* \"to\" ister, *make* yalın fiil ister."},{"soru":"*I'd rather attend a workshop ______ listen to a lecture.* Boşluğa ne gelir?","cozum":"**than**. \"Would rather V **than** V\" kalıbıdır; \"to\" yalnız *prefer … to …* yapısında kullanılır."}],"s":["encourage/enable + kişi + **to V**; make/let + kişi + **V**.","prefer V-ing **to** V-ing; would rather V **than** V.","*tend to* bir eğilimi, *always* kesin alışkanlığı anlatır."],"g":[{"h":"Öğrenme Etkinliklerini Konuşmak","s":"karsi | Fiilden sonra hangi biçim gelir? | to + V / yalın V ; Fiiller: encourage, enable, allow, want / make, let ; Örnek: It enables us to learn. / It makes us think."}]},{"c":"11/ingilizce","u":"t2","o":"k2","k":"ENG.11.2","t":{"tr":"Geleneksel ve teknoloji destekli eğitim","en":"Traditional and technology-supported education"},"m":"## İki Yaklaşımın Dili\nGeleneksel sınıf için **face-to-face, textbook, handout, teacher-centred**; teknoloji destekli sınıf için **distance learning, digital resources, student-centred, tech-driven** kelimeleri kullanılır. Teknoloji fiilleri: **access, install, update, subscribe (to), distract**.\n## Artı ve Eksileri Dengelemek\nGörüş paragrafında dört adım yeterlidir: konu cümlesi, artı, eksi, sonuç.\n1. *Technology has changed the way we learn.*\n2. ***On the one hand**, students can access resources anytime.*\n3. ***On the other hand**, notifications may distract them.*\n4. ***All in all**, a balanced mix works best.*\n\n**Although + cümle**, **despite + isim / V-ing** alır: *Although it is flexible, it needs discipline.* / *Despite its flexibility, it needs discipline.*","q":[{"soru":"*Although* cümlesini *despite* ile yeniden yaz: *Although the lesson was online, everybody took part.*","cozum":"***Despite the lesson being online**, everybody took part.* ya da *Despite the online lesson, …* \"Despite\"tan sonra çekimli cümle gelmez."},{"soru":"Yanlışı bul: *Students can access to the platform at home.*","cozum":"**access to** yanlış. Fiil olan *access* edat almaz: *access the platform*. İsimken edat alır: *have access to the platform*."}],"s":["*access* fiilken edatsız, isimken **to** ile kullanılır.","although + cümle; despite + isim ya da V-ing.","Görüş paragrafı: konu, artı, eksi, sonuç."],"g":[{"h":"İki Yaklaşımın Dili","s":"venn | Traditional or digital? | Traditional: face-to-face, printed textbooks, fixed timetable ; Digital: online access, flexible time, instant feedback ; ortak: a teacher, clear goals, practice"}]},{"c":"11/ingilizce","u":"t3","n":{"tr":"3. Tema: Personal Life & Well-Being","en":"Theme 3: Personal Life & Well-Being"},"b":1},{"c":"11/ingilizce","u":"t3","o":"k1","k":"ENG.11.3","t":{"tr":"Beden sağlığı: hastalık, beslenme ve hareket","en":"Physical health and well-being"},"m":"## Sağlık Sorununu Anlatmak\n*What's the matter?* sorusuna **have/have got + isim** ile cevap verilir: *I've got a sore throat / a high temperature / a backache.* Ağrıyan yeri söylerken **hurt** kullanılır: *My knee hurts.*\n## Tavsiye ve Süre\nTavsiye gücü artarak: *You **could** try stretching → You **should** stretch → You **had better** see a doctor.* **Had better** geçmiş değildir; \"yoksa kötü olur\" uyarısı taşır ve yalın fiil alır.\n\nŞikâyetin süresi için **Present Perfect**: *for two days* (süre) / *since Monday* (başlangıç). Sağlıklı yaşam kelimeleri: **a balanced diet, posture, vitamins, take care of, treat**.","q":[{"soru":"Boşlukları doldur: *I ______ (feel) tired ______ last week.*","cozum":"**have felt / have been feeling**, **since**. Başlangıç noktası verildiği için *since*, durum sürdüğü için Present Perfect kullanılır."},{"soru":"*You had better ______ (not/skip) breakfast.*","cozum":"**not skip**. Olumsuzu *had better **not** + V* biçimindedir; \"don't\" kullanılmaz."}],"s":["*for* süre, *since* başlangıç noktası gösterir.","*had better* güçlü tavsiyedir, yalın fiil alır.","Ağrı için *have a …ache* ya da *… hurts* kullanılır."],"g":[{"h":"Sağlık Sorununu Anlatmak","s":"akis | A short talk with a doctor | Problem: I've had a headache for two days > Question: Have you been sleeping well? > Advice: You should rest > Reaction: I'll try that"}]},{"c":"11/ingilizce","u":"t3","o":"k2","k":"ENG.11.3","t":{"tr":"Zihinsel ve duygusal iyi oluş; öbek fiiller","en":"Mental and emotional well-being; phrasal verbs"},"m":"## Duyguları Destekleyen Öbek Fiiller\n**Ayrılabilir** olanlarda zamir ortaya girer: *cheer **her** up, back **him** up, give **it** up*. **Ayrılmaz** olanlarda sonda kalır: *cope with **it**, get over **it***. İsim iki yere de gelebilir: *cheer up Ali / cheer Ali up*.\n## Dayanıklılık Üzerine Konuşmak\n**Growth mindset** \"yetenek çalışmayla gelişir\" inancıdır. *I can't do it* yerine *I can't do it **yet*** denir. **Self-esteem** özsaygı, **burnout** tükenmişlik, **loneliness** yalnızlıktır. Duygunun nedeni **because of + isim** ya da **because + cümle** ile verilir.\n\nDestek cümleleri kısa ve yargısız olmalıdır: *That sounds hard. Do you want to talk about it?* Uzun süren zorlanmada okul rehber öğretmenine ya da bir uzmana başvurmak doğru adımdır: *You could talk to the school counsellor.*","q":[{"soru":"Zamiri doğru yere koy: *I'm sad. Please cheer (up / me).* ve *It's stressful, but I can cope (it / with).*","cozum":"*cheer **me up*** ve *cope **with it***. İlki ayrılabilir, ikincisi ayrılmaz öbek fiildir."},{"soru":"*because* mı *because of* mu? *She felt better ______ her friends' support.*","cozum":"**because of**; ardından isim öbeği geliyor. Cümle gelseydi: *because her friends supported her*."}],"s":["Ayrılabilir öbek fiilde zamir fiil ile edatın arasına girer.","because + cümle, because of + isim.","*yet* eklemek olumsuz cümleyi gelişime açık hâle getirir."],"g":[{"h":"Duyguları Destekleyen Öbek Fiiller","s":"agac | Phrasal verbs for well-being | Well-being ; Support: cheer up, back up ; Continue: carry on, build up ; Manage: cope with, get over ; Stop: give up"}]},{"c":"11/ingilizce","u":"t4","n":{"tr":"4. Tema: Family Life & Home","en":"Theme 4: Family Life & Home"},"b":1},{"c":"11/ingilizce","u":"t4","o":"k1","k":"ENG.11.4","t":{"tr":"Aile gelenekleri, film ve müzik tercihleri","en":"Family traditions and preferences"},"m":"## Birlikte Geçirilen Zaman\nAlışkanlık için **Present Simple + sıklık zarfı**: *We **usually** watch a film on Fridays.* Sıklık zarfı ana fiilden önce, *be* fiilinden sonra gelir: *Dinner **is always** at seven.* Kelimeler: **episode, contestant, talent show, soap opera, spoiler, streaming service**.\n## İlgi ve İsteklilik Kalıpları\n- **be keen on / be fond of + V-ing:** *My brother is keen on **playing** chess.*\n- **be willing to + V:** *I'm willing to **help**.*\n- **be interested in + V-ing**\n\nOrtak karar verirken: *How about watching a comedy? — I'd rather watch a documentary. — Fair enough, let's take turns.*","q":[{"soru":"Boşlukları doldur: *She is fond of ______ (cook) and she is willing ______ (teach) us.*","cozum":"**cooking** (edattan sonra V-ing) ve **to teach** (*willing to V*)."},{"soru":"Zarfı yerleştir: *We are late for dinner.* (never)","cozum":"*We are **never** late for dinner.* \"Be\" fiili varsa sıklık zarfı ondan sonra gelir."}],"s":["Edattan sonra gelen fiil **-ing** alır: keen on, fond of, interested in.","Sıklık zarfı ana fiilden önce, *be* fiilinden sonradır.","*be willing to* gönüllülüğü anlatır."],"g":[{"h":"Birlikte Geçirilen Zaman","s":"cubuk | How often? (approximate %) | always=100 ; usually=80 ; often=60 ; sometimes=40 ; rarely=10 ; never=0"}]},{"c":"11/ingilizce","u":"t4","o":"k2","k":"ENG.11.4","t":{"tr":"Evi paylaşmak: sorun, uzlaşma ve sorumluluk","en":"Sharing a home: problems and solutions"},"m":"## Şikâyeti Kırmadan Söylemek\n*You always leave a mess!* suçlayıcıdır. **I-message** daha etkilidir: *I feel stressed **when** the kitchen is messy. **Could we** share the chores?*\n## Zorunluluk ve İstek\n| Anlam | Kalıp | Örnek |\n|---|---|---|\n| Kişisel zorunluluk | must | I must call my mum. |\n| Dış kural | have to | We have to be home by nine. |\n| Gerek yok | don't have to | You don't have to cook. |\n| Yasak | mustn't | You mustn't open my letters. |\n\n**Don't have to** ile **mustn't** eş anlamlı değildir. Rahatsız eden alışkanlık için **be always V-ing** kullanılır: *He's always **borrowing** my charger!* Kelimeler: **privacy, chore, take responsibility, set rules, forgive, misunderstanding**.","q":[{"soru":"*mustn't* mi *don't have to* mu? *It's Sunday, so you ______ get up early.*","cozum":"**don't have to**. Yasak yok, yalnızca gerek yok."},{"soru":"Cümleyi I-message yap: *You never tidy the room!*","cozum":"*I feel uncomfortable when the room is untidy. **Could you help me** tidy it?* Duygu, durum ve istek ayrı ayrı söylenir."}],"s":["mustn't yasak, don't have to gereksizlik bildirir.","I-message: duygu + durum + istek.","be always V-ing tekrarlanan rahatsızlığı anlatır."],"g":[{"h":"Şikâyeti Kırmadan Söylemek","s":"akis | From complaint to agreement | Describe: The music was loud last night > Feel: I couldn't concentrate > Ask: Could you use headphones after ten? > Agree: Let's write it down"}]},{"c":"11/ingilizce","u":"t5","n":{"tr":"5. Tema: Neighbourhood, City & Social Life","en":"Theme 5: Neighbourhood, City & Social Life"},"b":1},{"c":"11/ingilizce","u":"t5","o":"k1","k":"ENG.11.5","t":{"tr":"Şehir türleri: slow city, metropolis, sustainable city","en":"Types of cities"},"m":"## Şehir Kelimeleri\n**Cittaslow** hareketi İtalya'da başladı; Türkiye'nin ilk sakin şehri **Seferihisar**'dır (2009). **Suburb** kent dışı yerleşim, **municipality** belediye, **walkable** yürünebilir demektir.\n## Tanım Yaparken İlgi Cümleciği\n*A slow city is a place **where** people protect local life.* — *It is a city **which/that** produces little waste.* — *Residents **who** live there know each other.* Yer için **where**, nesne için **which/that**, insan için **who** kullanılır. *Where* cümleciğinde özne zaten vardır; *which* cümleciğinde özne ya da nesne eksiktir.","q":[{"soru":"*This is the neighbourhood ______ I grew up.* ve *This is the neighbourhood ______ won the prize.*","cozum":"**where** (I özne, cümle tam) ve **which/that** (cümlenin öznesi eksik)."},{"soru":"İki cümleyi birleştir: *Copenhagen is a city. Many people cycle to work there.*","cozum":"*Copenhagen is a city **where** many people cycle to work.* \"There\" düşer, yerine \"where\" gelir."}],"s":["Yer + tam cümle: *where*; yer + eksik cümle: *which/that*.","Seferihisar Türkiye'nin ilk Cittaslow üyesidir.","*liveable, walkable, well-planned* şehirleri niteleyen sıfatlardır."],"g":[{"h":"Şehir Kelimeleri","s":"karsi | Types of cities | Metropolis / Slow city / Sustainable city ; Population: very large / under 50,000 / any size ; Pace: fast / calm / planned ; Key idea: jobs and services / local food and culture / low waste and clean transport"}]},{"c":"11/ingilizce","u":"t5","o":"k2","k":"ENG.11.5","t":{"tr":"Köyde ve kentte sosyal yaşam","en":"Social life in rural and urban areas"},"m":"## Kırsal ve Kentsel Yaşam\n*There are **fewer** cars and there is **less** noise in a village.* Sayılabilenlerle **fewer / many / a few**, sayılamayanlarla **less / much / a little** kullanılır.\n## Buluşma ve Karşılaşma\n**Come across** rastlamak, **meet up (with)** buluşmak, **socialise** sosyalleşmek demektir. Davet: *Would you like to come to an exhibition on Saturday?* Kabul: *I'd love to.* Ret: *I'd love to, but I have to study.* Reddederken neden söylemek kibarlık gösterir.\n\n**Used to** değişen yaşamı anlatır: *My grandparents **used to know** everyone in the street.*","q":[{"soru":"*fewer* mı *less* mi? *There is ______ traffic and there are ______ shops.*","cozum":"**less** traffic (sayılamaz) ve **fewer** shops (sayılabilir çoğul)."},{"soru":"Daveti kibarca reddet: *Would you like to meet up tomorrow?*","cozum":"*I'd love to, but I have a dentist appointment. How about Sunday?* Teşekkür/istek, neden ve yeni öneri birlikte verilir."}],"s":["Sayılabilen çoğul *fewer*, sayılamayan *less* alır.","come across = rastlamak; meet up = buluşmak.","Kibar ret: istek + neden + alternatif."],"g":[{"h":"Kırsal ve Kentsel Yaşam","s":"venn | Village life and city life | Village: close bonds, quiet nights, limited services ; City: exhibitions and concerts, crowded transport, more job options ; ortak: neighbours, celebrations, public places"}]},{"c":"11/ingilizce","u":"t6","n":{"tr":"6. Tema: World & Culture","en":"Theme 6: World & Culture"},"b":1},{"c":"11/ingilizce","u":"t6","o":"k1","k":"ENG.11.6","t":{"tr":"Dünyada müzik, sanat ve kültür kutlamaları","en":"Music, art and cultural celebrations"},"m":"## Sanat Kelimeleri\n**Compose** beste yapmak, **rehearse** prova etmek, **pass down** kuşaktan kuşağa aktarmak, **take part in** katılmak demektir. *Folk songs **are passed down** from one generation to the next.*\n## Etkiyi Anlatmak: -ed / -ing ve so / such\nSıfat **-ing** ile nedeni, **-ed** ile duyguyu anlatır: *The show was **impressive/amazing**; we were **amazed**.*\n**so + sıfat + that**, **such + (a/an) sıfat isim + that**: *The mural was **so** colourful **that** everybody stopped.* / *It was **such a** colourful mural **that** everybody stopped.*","q":[{"soru":"Cümleyi *such* ile yaz: *The concert was so good that we stayed until midnight.*","cozum":"*It was **such a good concert that** we stayed until midnight.* \"Such\"tan sonra isim gelir; tekil sayılabilir isimde \"a/an\" gerekir."},{"soru":"*We were ______ (fascinate) by the ______ (fascinate) dance.*","cozum":"**fascinated** (duyan kişi) ve **fascinating** (duygu veren şey)."}],"s":["-ing nedeni, -ed duyguyu niteler.","so + sıfat; such + (a/an) + sıfat + isim.","pass down bir geleneği sonraki kuşağa aktarmaktır."],"g":[{"h":"Sanat Kelimeleri","s":"agac | Arts vocabulary | Arts ; Music: orchestra, folk music, anthem, rehearse ; Visual arts: sculpture, mural, pottery, exhibition ; Stage: performer, live performance, presenter"}]},{"c":"11/ingilizce","u":"t6","o":"k2","k":"ENG.11.6","t":{"tr":"Spor kültürü ve yarışmalar","en":"Sports culture and competitions"},"m":"## Spor Dili\n**Win** maç, kupa ya da madalya kazanmaktır; rakip için **beat** kullanılır: *We **won** the match. We **beat** the other team.* Kelimeler: **referee, spectator, supporter, championship, league, court (tenis), pitch (futbol)**.\n## Haber Anlatımı\nMaç haberi **Simple Past** ile ilerler, önceki olay **Past Perfect** alır: *By half-time they **had scored** twice, but we **won** 3–2.*\n**Fair play**, kazanmaktan önce saygıyı anlatır: rakibi tebrik etmek, hakem kararına uymak. *What matters is how you play.*","q":[{"soru":"*won* mı *beat* mi? *Our school ______ the final. We ______ last year's champion.*","cozum":"**won** the final (yarışma) ve **beat** last year's champion (rakip)."},{"soru":"*When we arrived, the match ______ (start) ten minutes earlier.*","cozum":"**had started**. Geliş geçmişte; maçın başlaması ondan da önce olduğu için Past Perfect gerekir."}],"s":["win + maç/kupa, beat + rakip.","play top oyunu, go V-ing, do diğer sporlar.","Geçmişten önceki olay Past Perfect ile anlatılır."],"g":[{"h":"Spor Dili","s":"karsi | Sports collocations | Verb / Example ; Ball games: play / play volleyball ; Activities in -ing: go / go swimming ; Others: do / do karate"},{"h":"Haber Anlatımı","s":"tense | By half-time they had scored twice, but we won | -2 had scored ; -1 won"}]},{"c":"11/ingilizce","u":"t7","n":{"tr":"7. Tema: Nature & Global Problems","en":"Theme 7: Nature & Global Problems"},"b":1},{"c":"11/ingilizce","u":"t7","o":"k1","k":"ENG.11.7","t":{"tr":"Küreselleşme: sorunlar ve çözümler","en":"Globalisation: problems and solutions"},"m":"## Neden ve Sonuç Bağlaçları\n- **Neden:** because, because of, due to, as a result of\n- **Sonuç:** so, therefore, as a result\n- **lead to / result in + isim:** *Fast trade can **lead to job loss** in some towns.*\n- **result from** ters yöndedir: *Job loss **results from** …*\n## Tartışma Dili\nKüreselleşme **cultural exchange** ve daha geniş seçenek getirir; aynı zamanda **consumption habits** değişir ve yerel üretici zorlanabilir. Dengeli cümle: *It has raised living standards in many places; **however**, the benefits are not shared equally.* Çözüm öbek fiilleri: **come up with** (çözüm bulmak), **face up to** (yüzleşmek).","q":[{"soru":"*result in* mi *result from* mu? *Many health problems ______ poor eating habits.*","cozum":"**result from**: sorunlar (sonuç), kötü beslenmeden (neden) kaynaklanır."},{"soru":"*Because of* ile yaz: *Because demand fell, the factory closed.*","cozum":"***Because of the fall in demand**, the factory closed.* Cümle, isim öbeğine dönüştürülür."}],"s":["result in → sonuç; result from → neden.","due to / because of isim öbeği alır.","*however* noktalı virgül ya da noktadan sonra, ardından virgülle kullanılır."],"g":[{"h":"Neden ve Sonuç Bağlaçları","s":"akis | One cause, several effects | Global trade grows > Goods become cheaper > Some local jobs disappear > Workers need new skills"}]},{"c":"11/ingilizce","u":"t7","o":"k2","k":"ENG.11.7","t":{"tr":"Çevre sorunları ve çözüm önerileri; koşul cümleleri","en":"Environmental issues and solutions; conditionals"},"m":"## Çevre Kelimeleri\n**Contamination** kirlenme, **sea level rise** deniz seviyesinin yükselmesi, **zero-waste** sıfır atık demektir. **Cut down on** azaltmak, **clean up** temizlemek, **run out of** tüketmektir.\n## Koşul Cümleleri\n| Tür | Yapı | Örnek |\n|---|---|---|\n| 0: genel gerçek | if + present, present | If ice melts, sea level rises. |\n| 1: gerçek olasılık | if + present, will + V | If we plant trees, the air will improve. |\n| 2: hayali durum | if + past, would + V | If everyone cycled, cities would be quieter. |\n\n**Unless = if not:** *We won't succeed **unless** we act together.* \"If\" bölümünde *will* ya da *would* kullanılmaz.","q":[{"soru":"*If people ______ (use) less plastic, rivers would be cleaner.*","cozum":"**used**. Ana cümledeki \"would be\" ikinci tür koşulu gösterir; if bölümünde Simple Past gelir."},{"soru":"*Unless* ile yaz: *If we don't cut emissions, temperatures will rise.*","cozum":"***Unless we cut** emissions, temperatures will rise.* \"Unless\" olumsuz anlam taşıdığı için fiil olumlu yazılır."}],"s":["1. tür: present + will; 2. tür: past + would.","unless = if not; ardından olumlu fiil gelir.","cut down on azaltmak, run out of tüketmek demektir."],"g":[{"h":"Çevre Kelimeleri","s":"dongu | How heating feeds itself | Burning fossil fuels > More carbon emissions > Global heating > Ice caps melt > Less sunlight reflected"}]},{"c":"11/ingilizce","u":"t8","n":{"tr":"8. Tema: Universe & Future","en":"Theme 8: Universe & Future"},"b":1},{"c":"11/ingilizce","u":"t8","o":"k1","k":"ENG.11.8","t":{"tr":"Geleceğin yaşam biçimleri","en":"Future lifestyles"},"m":"## Gelecekten Söz Etmek\n*Smart homes **will probably** become common.* Dikkat: **probably** olumluda *will*'den sonra, olumsuzda *won't*'tan önce gelir: *People **probably won't** stop meeting face to face.*\n## Future Continuous ve Future Perfect\n- **will be V-ing:** gelecekte o anda sürüyor olacak. *In 2040 many people **will be working** from home.*\n- **will have V3:** o zamana kadar bitmiş olacak. *By 2040 engineers **will have built** cleaner planes.*\nKelimeler: **telecommuting** (uzaktan çalışma), **wearable** (giyilebilir), **augmented reality (AR)**, **virtual reality (VR)**, **be equipped with**.","q":[{"soru":"*By the time you wake up, the robot ______ (clean) the kitchen.*","cozum":"**will have cleaned**. \"By the time\" ile o ana kadar tamamlanan iş anlatılır."},{"soru":"*This time next year I ______ (study) at university.*","cozum":"**will be studying**. \"This time next year\" gelecekte sürmekte olan eylemi gösterir."}],"s":["by + gelecek zaman → will have V3.","this time tomorrow/next year → will be V-ing.","may/might ihtimali, will definitely kesinliği anlatır."],"g":[{"h":"Gelecekten Söz Etmek","s":"cubuk | How sure are you about the future? (%) | will definitely=95 ; will probably=75 ; may / might=50 ; probably won't=25 ; definitely won't=5"},{"h":"Future Continuous ve Future Perfect","s":"tense | will be working / will have finished | 1 will have finished ; 2..3 will be working"}]},{"c":"11/ingilizce","u":"t8","o":"k2","k":"ENG.11.8","t":{"tr":"Yeni teknolojiler ve buluşlar","en":"New technologies and inventions"},"m":"## Buluşu Tanıtmak\nAmaç bildirme: *A drone **is used for delivering** parcels.* / *It **is used to deliver** parcels.* **used for + V-ing**, **used to + V**. Bu yapı geçmiş alışkanlık bildiren *used to* ile karıştırılmaz; burada önünde **is/are** vardır.\n## Teknolojiyi Değerlendirmek\n**Cutting-edge** en yeni, **self-driving vehicle** sürücüsüz araç, **solar panel** güneş paneli, **track** izlemek, **generate** üretmek demektir. *Solar panels **generate** electricity; a smartwatch **tracks** your pulse.*\n\nİyi bir değerlendirme üç soruyu sorar: *Who benefits? What are the risks? Who is responsible?* Örneğin AI home assistants kolaylık sağlar; **privacy** sorusu açık kalır.","q":[{"soru":"*is used for* ile yaz: *We use this app to translate signs.*","cozum":"*This app **is used for translating** signs.* Nesne özneye dönüşür, \"for\"dan sonra V-ing gelir."},{"soru":"Farkı açıkla: *He used to drive.* / *This tool is used to drive screws.*","cozum":"İlki geçmişte kalan alışkanlık (eskiden sürerdi), ikincisi edilgen amaç cümlesidir (vida takmak için kullanılır). Ayıran işaret *is/are* fiilidir."}],"s":["be used for V-ing = be used to V: amaç.","used to V (be olmadan): geçmiş alışkanlık.","Buluş tanıtımı: sorun, buluş, çalışma, sonuç."],"g":[{"h":"Buluşu Tanıtmak","s":"akis | Presenting an invention | Problem: People forget their pills > Invention: A smart pill box > How it works: It sends a reminder > Result: Fewer missed doses"}]},{"c":"11/ingilizce","u":"u1","o":"k1","m":"## İş İlanı Okuma Stratejisi\nİlanda önce **görev (duties)**, sonra **koşul (requirements)** aranır. *Must have* zorunlu, *would be an advantage* tercih sebebidir. Bu ayrım sınavdaki \"Which one is NOT necessary?\" sorularının anahtarıdır.","s":["*must have* zorunlu koşul, *an advantage* ek avantajdır."],"g":[{"h":"İş İlanı Okuma Stratejisi","s":"akis | Reading a job advert | Job title > Duties: be responsible for > Requirements: must have > Extras: would be an advantage"}]},{"c":"11/ingilizce","u":"u1","o":"k2","m":"## Gelecek Kiplerini Seçmek\nKarar konuşma anında verildiyse **will**, önceden niyet varsa **be going to**, randevu ya da biletle kesinleştiyse **Present Continuous** kullanılır. Resmî program ve tarifeler **Present Simple** alır: *The train leaves at six.*","s":["Anlık karar *will*, niyet *going to*, düzenleme *be V-ing*."],"g":[{"h":"Gelecek Kiplerini Seçmek","s":"karsi | Choosing a future form | Form / Example ; Instant decision: will / I'll help you. ; Intention: be going to / I'm going to study law. ; Arrangement: be V-ing / I'm meeting Ece at five. ; Timetable: present simple / The course starts on Monday."}]},{"c":"11/ingilizce","u":"u2","o":"k1","m":"## Karar Şeması\n*I stopped **smoking*** (bıraktım) ile *I stopped **to smoke*** (sigara içmek için durdum) arasındaki fark, \"to V\"nin amaç bildirmesinden gelir. *Remember to lock* ileriye, *remember locking* geriye bakar.","s":["*stop V-ing* bırakmak, *stop to V* bir şey için durmaktır."],"g":[{"h":"Karar Şeması","s":"agac | Verb patterns | Verb + ? ; + V-ing: enjoy, avoid, finish, mind ; + to V: decide, hope, want, promise ; İkisi de (anlam aynı): start, begin, like ; İkisi de (anlam farklı): stop, remember, try"}]},{"c":"11/ingilizce","u":"u2","o":"k2","m":"## could mu, was able to mu?\nGeçmişte **genel yetenek** için *could*: *I could swim at five.* **Tek bir olayda başarma** için *was able to / managed to*: *The door was locked, but we **were able to** get in.* Olumsuzda ikisi de kullanılabilir.","s":["Tek olaydaki başarı *was able to / managed to* ister."],"g":[{"h":"could mu, was able to mu?","s":"karsi | Past ability | could / was able to – managed to ; General ability: ✓ / ✓ ; One successful event: ✗ / ✓ ; Negative: couldn't / wasn't able to"}]},{"c":"11/ingilizce","u":"u3","o":"k1","m":"## Zaman Çizgisinde Görmek\nOlaylar gerçekleştikleri sırayla anlatılıyorsa Past Perfect gerekmez: *I got up, had breakfast and left.* Sıra bozulduğunda ya da \"zaten bitmişti\" denmek istendiğinde gerekir.","s":["Sıra değişiyorsa önceki olay *had V3* alır."],"g":[{"h":"Zaman Çizgisinde Görmek","s":"tense | When I arrived, the bus had left | -3 had left ; -1 arrived"}]},{"c":"11/ingilizce","u":"u3","o":"k2","m":"## Teselli Konuşmasının Akışı\n*Don't worry* tek başına duyguyu küçümser gibi algılanabilir; önce duyguyu tanımak (*That must be hard*) daha iyi bir başlangıçtır. Yardım teklifinde **Shall I …?** ve **Would you like me to …?** kullanılır.","s":["*Would you like me to + V* kibar yardım teklifidir."],"g":[{"h":"Teselli Konuşmasının Akışı","s":"akis | Showing sympathy | Listen: Oh no, what happened? > Sympathise: I'm so sorry to hear that > Offer: Is there anything I can do? > Close: I'm here if you need me"}]},{"c":"11/ingilizce","u":"u4","o":"k1","m":"## Kesintiye Uğrayan Eylem\nUzun, arka plandaki eylem **was/were V-ing**; onu kesen kısa olay **Simple Past** alır. *While* genellikle uzun eylemin, *when* kısa olayın önüne gelir.","s":["while + uzun eylem; when + kısa olay."],"g":[{"h":"Kesintiye Uğrayan Eylem","s":"tense | She was studying when the phone rang | -3..-1 was studying ; -2 rang"}]},{"c":"11/ingilizce","u":"u4","o":"k2","m":"## Pişmanlık, Eleştiri ve Tahmin\nÜçü de geçmişe bakar; farkı **kesinlik** ve **duygu** belirler. Sınavda ipucu cümlesini oku: \"The light is on\" gibi bir kanıt *must have* yönünü gösterir.","s":["Kanıt varsa *must have*, pişmanlık varsa *should have*."],"g":[{"h":"Pişmanlık, Eleştiri ve Tahmin","s":"karsi | Past modals | Meaning / Example ; should have V3: regret or criticism / I should have called. ; could have V3: missed possibility / We could have won. ; must have V3: strong deduction / She must have forgotten. ; can't have V3: impossible / He can't have seen it."}]},{"c":"11/ingilizce","u":"u5","o":"k1","m":"## Üç Benzer Yapı\n*Would* yalnızca tekrarlanan **eylemler** için kullanılır, durumlar için kullanılmaz: *I would visit her* olur, *I would have a dog* (sahip olma durumu) olmaz.","s":["*would* durum fiilleriyle geçmiş alışkanlık bildirmez."],"g":[{"h":"Üç Benzer Yapı","s":"karsi | used to family | used to V / be used to V-ing / get used to V-ing ; Meaning: past habit / familiar now / becoming familiar ; Example: I used to live here. / I'm used to living alone. / I'm getting used to living alone."}]},{"c":"11/ingilizce","u":"u5","o":"k2","m":"## Bir Adım Geri Kuralı\nGerçek **şimdiyse** dilek Simple Past, gerçek **geçmişteyse** Past Perfect alır. Gelecekte değişmesini istediğin davranış için **would**: *I wish you would listen.*","s":["Dilek cümlesinde zaman gerçeğe göre bir adım geriye gider."],"g":[{"h":"Bir Adım Geri Kuralı","s":"akis | Wish moves one tense back | Reality now: I don't have time > Wish: I wish I had time > Reality past: I didn't study > Wish: I wish I had studied"}]},{"c":"11/ingilizce","u":"u6","o":"k1","m":"## Özrün Üç Parçası\n**apologise to** kişi, **apologise for** neden alır: *She apologised **to** me **for** being late.* *I'm sorry but…* diye başlayan uzun mazeret özrü zayıflatır.","s":["apologise *to* kişi *for* V-ing."],"g":[{"h":"Özrün Üç Parçası","s":"akis | A good apology | Admit: I'm sorry I was late > Explain: I missed the bus > Repair: I'll leave earlier next time"}]},{"c":"11/ingilizce","u":"u6","o":"k2","m":"## Tavsiyenin Gücü\nTavsiyeyi yumuşatmak için *maybe, perhaps, if I were you* eklenir: *If I were you, I'd talk to her.* Burada **were** her özneyle kullanılır ve \"ben olsam\" anlamı verir.","s":["*If I were you, I'd…* yumuşak tavsiyedir."],"g":[{"h":"Tavsiyenin Gücü","s":"cubuk | Strength of advice (relative) | could=30 ; should / ought to=60 ; had better=80 ; must=95"}]},{"c":"11/ingilizce","u":"u7","o":"k1","m":"## Etkenden Edilgene Adım Adım\n**By** yalnızca yapan kişi önemliyse eklenir: *Hagia Sophia was designed **by** Isidore and Anthemius.* Zaman, *be* fiilinde görünür: is made, was made, has been made, will be made.","s":["Edilgende zamanı *be*, anlamı V3 taşır."],"g":[{"h":"Etkenden Edilgene Adım Adım","s":"akis | Active to passive | Active: They built the bridge in 1973 > Object first: The bridge > be + V3: was built > Result: The bridge was built in 1973"}]},{"c":"11/ingilizce","u":"u7","o":"k2","m":"## Yer Tanıtımı Haritası\n*Pamukkale **is located in** Denizli and **is known for** its white terraces.* Konum için **is located in**, ün için **is famous/known for**, uzaklık için **is … away from** kullanılır.","s":["*be located in*, *be known for* tanıtım yazısının temel kalıplarıdır."],"g":[{"h":"Yer Tanıtımı Haritası","s":"harita | Places to present in a guide text | tr ; History: İstanbul, Çanakkale, Şanlıurfa ; Nature: Nevşehir, Denizli, Rize ; Coast: Antalya, Muğla, İzmir"}]},{"c":"11/ingilizce","u":"u8","o":"k1","m":"## Kural Tablosu\n*Be allowed to* bütün zamanlara girebilir: *We **weren't allowed to** play inside.* *Must*ın geçmişi yoktur; yerine **had to** gelir.","s":["must'ın geçmişi *had to*, can'inki *was allowed to / could* olur."],"g":[{"h":"Kural Tablosu","s":"karsi | Rules in sport | Meaning / Example ; must / have to: necessary / Players must wear shin guards. ; can / be allowed to: permitted / You can substitute a player. ; mustn't / can't: forbidden / You can't touch the ball. ; don't have to: not necessary / You don't have to be tall."}]},{"c":"11/ingilizce","u":"u8","o":"k2","m":"## Aktarmada Üç Değişim\nAktarma fiili şimdiki zamandaysa (*He says…*) zaman değişmez. Evrensel gerçeklerde de değişmeyebilir: *He said that water boils at 100 °C.* Sorularda **düz cümle sırası** kullanılır: *She asked where **I lived***.","s":["Aktarılan soruda yardımcı fiil başa geçmez."],"g":[{"h":"Aktarmada Üç Değişim","s":"akis | Reported speech | Direct: \"I am playing today\" > Pronoun: I → he > Tense: am → was > Time: today → that day"}]},{"c":"11/ingilizce","u":"u9","o":"k1","m":"## Sıfatların Sırası\nBir isimden önce genellikle iki ya da üç sıfat yeterlidir. **Reliable** güvenilir, **stubborn** inatçı, **considerate** düşünceli demektir; *sensible* (sağduyulu) ile *sensitive* (duyarlı) karıştırılmaz.","s":["Görüş sıfatı, nesnel sıfatlardan önce gelir."],"g":[{"h":"Sıfatların Sırası","s":"akis | Order of adjectives | opinion: a lovely > size: small > age: old > colour: brown > origin: Turkish > noun: rug"}]},{"c":"11/ingilizce","u":"u9","o":"k2","m":"## Virgül Anlamı Değiştirir\nNesne konumundaki ilgi zamiri tanımlayıcı cümlecikte düşebilir: *The book (that) I read was great.* Özne konumundaysa düşmez: *The man **who** called…*","s":["Virgüllü cümlecikte *that* kullanılmaz."],"g":[{"h":"Virgül Anlamı Değiştirir","s":"karsi | Defining and non-defining | Defining / Non-defining ; Comma: no / yes ; that: possible / not possible ; Example: My brother who lives in Ankara is a vet. / My brother, who lives in Ankara, is a vet. ; Meaning: I have several brothers. / I have one brother."}]},{"c":"11/ingilizce","u":"u10","o":"k1","m":"## Görüş Paragrafının İskeleti\nKatılmazken önce ortak noktayı söylemek konuşmayı açık tutar: *I see your point, **but**…* *I'm agree* yanlıştır; **agree** fiildir: *I agree with you.*","s":["*I agree* doğru, *I am agree* yanlıştır."],"g":[{"h":"Görüş Paragrafının İskeleti","s":"akis | Opinion paragraph | Opinion: I believe that > Reason: because / since > Example: for instance > Balance: Although some people say > Conclusion: For these reasons"}]},{"c":"11/ingilizce","u":"u10","o":"k2","m":"## Beklentinin Derecesi\n*You're supposed to take off your shoes* bir beklentiyi, *you have to* kesin kuralı bildirir. **Was supposed to** çoğu zaman gerçekleşmemiş beklentidir: *He was supposed to come* (ama gelmedi).","s":["*was supposed to* gerçekleşmeyen beklentiyi sezdirir."],"g":[{"h":"Beklentinin Derecesi","s":"cubuk | From free choice to rule (relative) | be allowed to=20 ; be supposed to=55 ; be expected to=70 ; have to=95"}]}],b=0;A.forEach(function(a){var units=App.data.content[a.c],u=units.find(function(x){return x.id===a.u;});if(!u){u={id:a.u,name:a.n,outcomes:[]};if(a.b)units.splice(b++,0,u);else units.push(u);}if(!a.o)return;var o=u.outcomes.find(function(x){return x.id===a.o;});if(!o){o={id:a.o,code:a.k,title:a.t,content:{anlatim:"",ornekler:[],ozet:[]}};if(!a.k)delete o.code;u.outcomes.push(o);}var c=o.content;if(a.m)c.anlatim=(c.anlatim?c.anlatim.replace(/\s+$/,"")+"\n\n":"")+a.m;c.ornekler=(c.ornekler||[]).concat(a.q||[]);c.ozet=(c.ozet||[]).concat(a.s||[]);if(a.g)c.gorseller=a.g;});})();
