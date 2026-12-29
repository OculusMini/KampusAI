# Yapay zekâ doğruluk ölçümü

150 çıkmış ÖSYM sorusuyla (2025 ve 2026 YKS) yapay zekâ asistanının doğruluğunu, kural motorunun etkisini, süreyi ve belleği ölçer.
Fizik, kimya, matematik, biyoloji ve Türkçeden 30'ar soru vardır.

## Çalıştırma

```powershell
npm run olcum -- --bilgisayar "PC 1"
```

Bu komut cihazdaki Qwen3.5-4B modelini açar, soruları gerçek uygulamanın asistanından geçirir, tabloları ve iki grafiği üretir.
Yarıda kesilirse aynı komut kaldığı yerden sürer.

| Seçenek | İşi |
|---|---|
| `--adet 10` | Küçük deneme: dersler ve soru tipleri dengeli seçilir |
| `--yalniz-rapor` | Soru sormadan tabloları ve grafikleri yeniler |
| `--bastan` | Ölçüme sıfırdan başlar, eski sonucu `.eski` adıyla saklar |
| `--model bulut --bulut-onay` | Uygulamanın bulut modelini ölçer. Sorular internete gider ve uygulamanın bütün kullanıcılarla ortak kotasından harcar. Günlük sınıra takılırsa ertesi gün aynı komutla sürer |
| `--llama --gguf --mmproj` | Model dosyalarını elle gösterir |

## İkinci bilgisayar

1. Proje klasörünü kopyala, Node.js 22 veya üstünü kur, `npm install` çalıştır. Windows'ta Edge yeterlidir; başka sistemde `npx playwright install chromium` gerekir.
2. `egitim/veri/yks/olcum/` klasöründen `sorular.jsonl` ve `gorseller/` öğelerini USB ile aynı yere taşı. Git'e girmezler.
3. KampüsAI uygulamasında Ayarlar → Yapay zekâ bölümünden modeli cihaza indir (Ollama'daki `qwen3.5:4b` de olur).
4. `npm run olcum -- --bilgisayar "PC 2"` çalıştır.
5. `sonuclar/PC-2/` klasörünü ilk bilgisayarın `sonuclar/` klasörüne kopyala ve orada `--yalniz-rapor` çalıştır.

## ChatGPT ve Gemini (elle, ücretsiz)

`elle/sorular.html` sayfasını aç, her soruyu düğmeyle kopyalayıp yeni bir sohbete yapıştır.
Şıkkı `elle/cevaplar.csv` dosyasına yaz: `A`-`E`, cevap vermediyse `boş`; sormadığın soruyu boş bırak.
Sütun adını model sürümüyle değiştirebilir, yeni sütun ekleyebilirsin. Sonra `--yalniz-rapor` çalıştır.

## Dosyalar (`egitim/veri/yks/olcum/`)

- `sorular.jsonl`: kimlik, yıl, sınav, ders, konu, tip (`metin` / `fotograf`), metin ya da görsel, doğru şık, kaynak
- `sonuclar/<bilgisayar>/`: ham cevaplar, işlemci, RAM ve ekran kartı bilgisi
- `rapor/`: `ozet.csv`, `soru-sonuclari.csv`, `grafik-dogruluk.png`, `grafik-kural-motoru.png`

**Telif:** Soruların hakkı ÖSYM'ye aittir. Bu klasör `.gitignore` içindedir; paylaşma, internete yükleme.

## Puanlama

- Her sonuç **doğru, yanlış, boş** ya da **gizlendi** olur. Oranın paydası bütün sorulardır.
- *İlk cevap* modelin kural motorundan önceki cevabıdır, *son cevap* öğrencinin gördüğüdür.
- Uygulamanın süre sınırını aşan soru boş sayılır ve "zaman aşımı" sütununda görünür. Bağlantı hatası kaydedilmez, soru yeniden sorulur.
- Kural motoru durumu: geçti, düzeltildi, gizlendi, kapsam dışı. "Geçti" cevabın doğru olduğunu göstermez.

## Sonuçları yorumlarken

- Fotoğraflı ve metin soruları **farklı sorulardır**; fotoğraflılarda şekil ve formül de vardır. Aradaki fark yalnız okuma hatası değildir.
- Fotoğraflar kitapçık PDF'inden kesilmiş temiz görüntülerdir (ÖSYM filigranı üstünde). Telefonla çekilen fotoğrafta sonuç daha düşük olabilir.
- Her soru bir kez sorulur ve model her seferinde aynı cevabı vermeyebilir. Ders başına yaklaşık 15 soruda tek soru oranı 7 puan değiştirir.
- İnternet araması ve hesap makinesi kapalıdır.
- Bellek, model motorunun RAM kullanımıdır; ekran kartı belleğini içermez. Ölçerken başka ağır program çalıştırma.
- Konu etiketlerini yapay zekâ yazdı (`konular.json`), öğretmen denetiminden geçmedi.

## Soru seti (yalnız yeniden kurmak için)

Kitapçık PDF'lerini `egitim/veri/yks/kitapciklar/` içine `2026 tyt.pdf` biçiminde koy, `pip install pdfplumber` kur ve çalıştır:

```powershell
python tools/osym-olcum/soru-hazirla.py
```

Seçim her bilgisayarda aynıdır. Alt ya da üst simgesi kayıpsız okunamayan sorular fotoğraf olarak sorulur; ortak parçalı sorular alınmaz.

Puanlama testi: `node tools/osym-olcum-check.mjs` (`npm test` içinde de çalışır).
