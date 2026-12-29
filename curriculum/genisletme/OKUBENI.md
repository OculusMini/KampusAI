# Konu anlatımı genişletme dosyaları

`node tools/apply-genisletme.mjs` bu klasördeki `*.md` dosyalarını `js/data/content/*.js` içeriklerine ekler.
Mevcut kazanım kimlikleri, sırası ve metinleri değişmez; yalnızca ekleme yapılır. Metinler ve çizimler
KampüsAI için özgün yazılmıştır; TYMM (Maarif Modeli) öğrenme çıktısı kodları yalnızca başvuru olarak kullanılır.

```
@@ 9/fizik/u1/k1                 var olan kazanımı genişletir
+U 11/ingilizce/t11 | ad TR | ad EN     yeni ünite sona (+U! başa) eklenir
++ 11/kimya/u2/k7 | KİM.11.2.5 | Başlık TR | Title EN     yeni kazanım
## Bölüm başlığı                 anlatıma eklenen metin (Markdown + $LaTeX$)
%% tip | Başlık | veri           üstündeki başlığın altına çizim
?? soru                          örnek sorusu
!! çözüm                         örnek çözümü
** madde                         özet maddesi
```

Çizim tipleri ve veri yazımı `js/modules/lesson-diagrams.js` içinde açıklanır. Parçalar ` ; ` ile, akış adımları ` > ` ile ayrılır.
