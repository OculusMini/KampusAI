# Türkiye atlası

- ETOPO 2022, NOAA NCEI. Yükselti, batimetri, eğim ve 500 m aralıklı izohips katmanları için 60 yay saniyelik yüzey verisinin Türkiye kesiti 4 hücrede bir örneklendi (25,45–45,1°D ve 35,75–42,35°K). Mevcut atlas izdüşümüne yerleştirildi. Eğim, komşu hücreler arasındaki yükselti değişiminden hesaplandı. https://www.ncei.noaa.gov/products/etopo-global-relief-model
- İzoplet, TÜİK ADNKS 2024 il nüfusu ve uygulamadaki il yüzölçümlerine dayanan ters kare uzaklık ağırlıklı bir modeldir. https://nvi.gov.tr/kurumlar/nvi.gov.tr/IcSite/konya/haberler2025/2024_Iller_Listesi.pdf
- Uydu katmanı, uygulamadaki NASA Blue Marble bileşiğinin Türkiye kesitidir. Bkz. ../globe/README.md.
- Yol, demiryolu ve liman geometrileri Natural Earth 5.1.2 kamu malı verilerinden alındı. Ağlar gösterim için sadeleştirildi. https://www.naturalearthdata.com/about/terms-of-use/
- Havalimanı noktaları OurAirports kamu malı verilerinin 8 Kasım 2026 tarihli kesitidir. TR ülke kodlu, tarifeli hizmet işaretli, orta/büyük havaalanları seçilmiştir. https://ourairports.com/data/
- Konya göç katmanı, Konya Ticaret Odası 2024 Ekonomi Raporu içindeki TÜİK verisini kullanır. https://www.kto.org.tr/d/file/konya_ekonomi_raporu_2024.pdf

## 3D terrain (1.83)
terrain.bin: signed int16 little-endian metres, row-major north to south. Extent and grid in terrain.json. NOAA ETOPO 2022 v1, 60 arc-seconds, every second sample (~3 km). Raw data remains unchanged by the display exaggeration. Educational view, not surveying or navigation data.
