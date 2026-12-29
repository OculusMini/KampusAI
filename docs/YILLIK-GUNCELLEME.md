# Yıllık bilgi güncellemesi

Uygulamanın yeni sürümünü çıkarmadan her yıl değişen iki bilgi güncellenebilir. Uygulama bunları siteden okur;
internet yoksa ya da dosya geçersizse içindeki gömülü bilgiyi kullanır.

## 1. YKS tarihi (ÖSYM takvimi açıklanınca)

`site/public/yillik-bilgi.json` dosyasındaki `yks` satırını değiştir:

- `year`: sınav yılı, `date`: TYT günü (`YYYY-AA-GG`)
- `official`: ÖSYM duyurduysa `true`, tahminse `false` (uygulama "tahmini tarih" yazar)

Öğrencinin kendi girdiği tarih değiştirilmez; yalnız o tarih geçmişte kaldıysa yeni yılın tarihi gösterilir.

## 2. Taban puanlar (yerleştirme sonuçları yayımlanınca)

1. `python tools/build-tercih.py <programs.csv> 2026` komutunu çalıştır. Çıktı: `site/public/taban-puan-2026.json`.
2. `yillik-bilgi.json` içinde `tercih.year` değerini `2026` yap.

## 3. Denetle ve yayınla

`node tools/year-info-check.mjs` sitedeki dosyaları uygulamanın doğrulayıcısından geçirir. Sonra yalnız site yayınlanır;
exe, apk ve diğer paketler gerekmez. Dosyalar siteye yüklenene kadar uygulamada değişiklik görünmez.
