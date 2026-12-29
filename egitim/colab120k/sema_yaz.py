"""sema/ klasörünü yazar: müfredat haritası (tablodaki 11 ders; matematik ayrıntılı) ve kayıt şeması."""
import json

import ortak120k as O
import mat_mufredat as MM

DERSLER = {  # ders: (ünite, kazanım, pay, soru, şablon, şablon başı, metin, görsel, bilgi, adım)
    "matematik": (8, 30, 18, 18000, 900, 20, 15300, 2700, 3600, "01-02"),
    "edebiyat": (7, 14, 14, 14000, 1400, 10, 13720, 280, 2800, "06-07"),
    "fizik": (6, 21, 11, 11000, 550, 20, 8800, 2200, 2200, "03"),
    "kimya": (4, 19, 10, 10000, 500, 20, 9000, 1000, 2000, "04"),
    "biyoloji": (4, 25, 10, 10000, 625, 16, 8800, 1200, 2000, "05"),
    "ingilizce": (16, 31, 9, 9000, 900, 10, 8550, 450, 1800, "08"),
    "cografya": (4, 23, 8, 8000, 500, 16, 6400, 1600, 1600, "09"),
    "inkilap": (8, 21, 7, 7000, 700, 10, 6720, 280, 1400, "10"),
    "felsefe": (4, 13, 5, 5000, 500, 10, 4950, 50, 1000, "07"),
    "din": (5, 15, 4, 4000, 400, 10, 3960, 40, 800, "06"),
    "cagdas_tarih": (4, 6, 4, 4000, 400, 10, 3800, 200, 800, "10"),
}


def main():
    O.SEMA.mkdir(parents=True, exist_ok=True)
    harita = {"_aciklama": "Türkiye Yüzyılı Maarif Modeli temalarına eşlenmiş müfredat haritası. Öğrenme çıktısı kodları veri setinin iç "
                           "kodlarıdır; resmî MEB kodu yalnızca doğrulanabilenler için kayıtlarda 'resmi_kod' alanındadır. Ayrıntı her dersin "
                           "üretildiği adımda doldurulur.", "dersler": {}}
    for d, (u, k, pay, soru, sab, sb, metin, gor, bil, adim) in DERSLER.items():
        harita["dersler"][d] = dict(unite_sayisi=u, kazanim_sayisi=k, pay_yuzde=pay, soru=soru, sablon=sab, sablon_basina=sb,
                                    metin=metin, gorsel=gor, bilgi=bil, adim=adim, uniteler=None)
    m = harita["dersler"]["matematik"]
    m["uniteler"] = [dict(no=n, **v, kazanimlar=[dict(kod=kod, metin=t, siniflar=s, program=p, adim=a)
                                                  for kod, (un, t, s, p, a) in MM.KAZANIMLAR.items() if un == n])
                     for n, v in MM.UNITELER.items()]
    assert sum(len(x["kazanimlar"]) for x in m["uniteler"]) == 30 and len(m["uniteler"]) == 8
    toplam = {a: sum(v[i] for v in DERSLER.values()) for i, a in [(1, "kazanim"), (3, "soru"), (4, "sablon"), (6, "metin"), (7, "gorsel"), (8, "bilgi")]}
    assert toplam == {"kazanim": 218, "soru": 100000, "sablon": 7375, "metin": 90000, "gorsel": 10000, "bilgi": 20000}, toplam
    harita["toplam"] = toplam
    (O.SEMA / "mufredat_haritasi.json").write_text(json.dumps(harita, ensure_ascii=False, indent=1), encoding="utf-8")
    sema = {
        "soru": {"id": "DDD-SSSS-VV (ders öneki, şablon no, varyasyon)", "kayit_turu": "soru", "ders": "str", "adim": "01..10",
                 "sinif": "int", "siniflar": "[int]", "unite": "str", "maarif_tema": "str", "kazanim_kodu": "DDD-Mxx", "kazanim": "str",
                 "resmi_kod": "str (yalnızca doğrulanabilen MEB kodu)", "program": "maarif | maarif_gecis", "sablon_id": "DDD-SSSS",
                 "aile": "üretici aile", "kaynak_form": "int", "form": "0-2 (kök ifadesi kalıbı)", "varyasyon": "1..N",
                 "varyasyon_turu": "[sayisal, kok_ifadesi, istek_cercevesi]", "tur": "metin | gorsel", "gorsel_tipi": "sekil | ''",
                 "sunum": "sekil | sayfa | ''", "gorsel": "gorseller/... yolu", "zorluk": "1-5", "beceri": "beceri_temelli | islemsel",
                 "bilgi_ids": "[B-DDD-xxxx]", "soru_koku": "str", "secenekler": "[5 str]", "cevap": "A-E", "mod": "normal | sokratik",
                 "dogrulama": "{yontem, durum}", "ayrim": "atanmadi → egitim | dogrulama | test (Adım 10)",
                 "messages": "[system, user(text|image+text), assistant] — 100K ve tur50k.py ile aynı parçalı içerik"},
        "bilgi": {"id": "B-DDD-xxxx", "kayit_turu": "bilgi", "bilgi": "kanonik, değişmez metin", "aciklama": "örnek / türetme",
                  "kategori": "tanim | teorem | kural | ozellik | formul | ozdeslik | hesaplanmis | ...",
                  "dogrulama": "{yontem: tanim_teorem | hesap | tablo+kor_kontrol, durum}", "cerceve": "bilgi kartı görev çerçevesi",
                  "messages": "tek bilgi kartı"},
    }
    (O.SEMA / "kayit_semasi.json").write_text(json.dumps(sema, ensure_ascii=False, indent=1), encoding="utf-8")
    print("sema yazıldı:", toplam)


if __name__ == "__main__":
    main()
