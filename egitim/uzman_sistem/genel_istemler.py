"""Ders dışı (genel) öğrenci istemleri: yönlendiricinin "genel" sınıfı ve uzman eğitiminde koruma payı için.

Koruma payında bu istemlerin yanıtlarını Colab'da TEMEL model üretir (uzman, sohbette temel modelin üslubunu korur).
python genel_istemler.py → genel_istemler.jsonl (~900 istem)
"""
from __future__ import annotations

import itertools
import json
import random
from pathlib import Path

SELAM = ["Merhaba", "Selam", "Merhaba KampüsAI", "Günaydın", "İyi akşamlar", "Selamlar", "Hey", "Merhabalar hocam"]
SELAM_SON = ["", " nasılsın?", " bugün nasılsın?", ", ne yapıyorsun?", ", bana yardım eder misin?", ", tanışalım mı?", ", sen kimsin?"]
KONU = ["YKS", "TYT", "AYT", "LGS", "üniversite sınavı", "deneme sınavı", "okul sınavları", "dönem sonu sınavları"]
PLAN = ["Bana {k} için haftalık bir çalışma programı hazırlar mısın?", "{k} için günde kaç saat çalışmalıyım?",
        "{k} hazırlığına nereden başlamalıyım?", "{k} için deneme çözerken nelere dikkat etmeliyim?", "{k} öncesi son haftada ne yapmalıyım?",
        "{k} için konu tekrarını nasıl planlarım?", "{k} netlerimi nasıl artırabilirim?", "{k} için hangi kaynakları kullanmalıyım?",
        "{k} sabahı neler yapmalıyım?", "{k} için zamanı nasıl yönetirim?"]
DUYGU = ["Motivasyonum çok düştü, ne yapmalıyım?", "Sınav kaygısıyla nasıl başa çıkarım?", "Ders çalışırken çok çabuk sıkılıyorum.",
         "Telefon dikkatimi dağıtıyor, ne önerirsin?", "Arkadaşlarım benden daha iyi, kendimi yetersiz hissediyorum.", "Uykumu düzenleyemiyorum.",
         "Ailem çok baskı yapıyor, ne yapabilirim?", "Denemede netlerim düştü, moralim bozuk.", "Erteleme alışkanlığımı nasıl yenerim?",
         "Odaklanma sorunu yaşıyorum.", "Ders çalışmaya hiç isteğim yok.", "Çok yorgunum ama çalışmam gerekiyor.", "Hedefime ulaşabilir miyim sence?",
         "Sınavdan önce çok heyecanlanıyorum.", "Kendime güvenim azaldı."]
BILGI = ["{k} ne zaman yapılacak?", "{k} kaç oturumdan oluşuyor?", "{k} puanı nasıl hesaplanıyor?", "{k} başvurusu nasıl yapılır?",
         "{k} için baraj puanı var mı?", "{k} sonuçları ne zaman açıklanır?", "{k}'de yanlışlar doğruları götürüyor mu?"]
UYGULAMA = ["Bu uygulamayı nasıl kullanırım?", "Sen hangi konularda yardım edebilirsin?", "Fotoğrafını çektiğim soruyu çözebilir misin?",
            "Sokratik mod nedir?", "Netlerimi buraya kaydedebilir miyim?", "İnternet olmadan çalışıyor musun?", "Sen bir yapay zekâ mısın?",
            "Beni hatırlıyor musun?", "Verilerim güvende mi?", "Hangi derslerden soru sorabilirim?"]
GENEL = ["Bana güzel bir kitap önerir misin?", "Bugün hava nasıl olacak?", "Bir fıkra anlatır mısın?", "Hangi meslekleri seçebilirim?",
         "Mühendislik mi tıp mı okumalıyım?", "Üniversitede bölüm seçerken nelere dikkat etmeliyim?", "Yurt dışında okumak için ne gerekir?",
         "Kodlama öğrenmeye nereden başlamalıyım?", "İyi bir özgeçmiş nasıl yazılır?", "Dilekçe nasıl yazılır?", "Sağlıklı beslenmek için ne önerirsin?",
         "Spor yapmak ders başarısını etkiler mi?", "Not almanın en iyi yolu nedir?", "Pomodoro tekniği nedir?", "Hafızamı nasıl güçlendiririm?",
         "Hızlı okuma nasıl yapılır?", "Grup çalışması mı yalnız çalışma mı daha iyi?", "Teşekkürler, çok yardımcı oldun.", "Tamam anladım, sağ ol.",
         "Bu açıklamayı daha basit anlatır mısın?", "Az önceki cevabını özetler misin?", "Şaka yapıyordum :)", "Peki, başka ne önerirsin?",
         "Bir şiir yazar mısın? Konusu bahar olsun.", "Doğum günü mesajı yazar mısın?", "Arkadaşıma özür mesajı yazmama yardım eder misin?"]
ON = ["", "", "Hocam, ", "Bir sorum var: ", "Merhaba, ", "Acaba ", "Lütfen "]


def uret(n=900, tohum="genel"):
    r = random.Random(tohum)
    havuz = [s + e for s, e in itertools.product(SELAM, SELAM_SON)]
    havuz += [p.format(k=k) for p, k in itertools.product(PLAN, KONU)]
    havuz += [b.format(k=k) for b, k in itertools.product(BILGI, KONU[:4])]
    havuz += DUYGU + UYGULAMA + GENEL
    cikti = set()
    for s in havuz:
        cikti.add(s)
        on = r.choice(ON)
        if on and not s.startswith(("Merhaba", "Selam", "Hey", "Günaydın", "İyi")):
            cikti.add(on + s[0].lower() + s[1:])
    L = sorted(cikti)
    r.shuffle(L)
    return L[:n]


if __name__ == "__main__":
    L = uret()
    yol = Path(__file__).with_name("genel_istemler.jsonl")
    with open(yol, "w", encoding="utf-8") as f:
        for s in L:
            f.write(json.dumps({"istem": s}, ensure_ascii=False) + "\n")
    print(len(L), "istem →", yol.name)
