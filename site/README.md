# KampüsAI tanıtım sitesi

KampüsAI için 3B ağırlıklı, kaydırmayla canlanan tanıtım sayfası. Vite + vanilla JS, Three.js ve
GSAP ile yazıldı. Sunucu, `localStorage` veya IndexedDB kullanmaz; `npm run build`
çıktısı (`dist/`) herhangi bir statik sunucuda çalışır.

Ana adres `https://kampusai.alperenayleon-67a.workers.dev/`.
Alternatif adres `https://kampusai-tanitim.pages.dev/` aynı derlemeyi sunar. Pages üzerindeki
`/api` işlevi Gemini isteklerini Cloudflare hizmet bağı üzerinden mevcut KampüsAI sunucusuna iletir.
Kurulum paketleri her iki siteden de itch.io'daki aynı dosyalara gider.

## Hızlı başlangıç

Node.js 20.19+ veya 22.12+ gerekir.

```bash
npm install
npm run dev
```

Tarayıcıda terminalin yazdığı adresi aç (genellikle http://localhost:5173).

| Komut | Ne yapar |
|---|---|
| `npm run dev` | Geliştirme sunucusu, kaydedince sayfa yenilenir |
| `npm run build` | Yayına hazır statik dosyaları `dist/` klasörüne üretir |
| `npm run preview` | `dist/` klasörünü yerelde sunar (yayın öncesi son kontrol) |

## Sayfa yapısı

Sayfa, tanıtım filminin fikrini sürdürür: sıkıcı bir slayt katlanıp uygulamanın dünyasına dönüşür.
Her tam ekran bölüm (`section.slide[data-world]`) kendi sahnesi ve kamerası olan ayrı bir 3B dünyadır.
`src/worlds/engine.js` ekrandaki bir ya da iki dünyayı çizer ve bölüm sınırını `data-edge` ile seçilen
geçişle birleştirir (`water`, `torn`, `curl`, `blocks`, `light`).

| Bölüm | Dünya | Sahne |
|---|---|---|
| Açılış | `sea` | Slayt katlanıp kâğıt gemi olur; fırtına, fener, gün doğumu ve rota |
| Film | `slides` | 80 sn'lik filmin karelerinden oluşan girdap, önünde filmin kendisi |
| Konular | `city` | Her kitap uygulamadaki gerçek bir konudur, dokununca uygulamada açılır |
| Araçlar | `orbit` | Yerden uzaya çıkan şerit üzerinde sekiz uygulama ekranı |
| Tekrar | `domino` | 1, 3, 7, 16 ve 35. gün taşları |
| Yapay zekâ | `gate` | Cevap kartları denetim halkasından geçer |
| Kendin dene | `play` | pH deneyi, Dünya küresi, DNA, Soru Asistanı |
| Tercih | `mountain` | Her ışık 2025 taban puanı olan bir programdır |
| Kapanış | `finale` | Parçalar KampüsAI işaretini kurar |

- `--len` bölümün kaç ekran boyu sürdüğünü, `data-beat="0 0.4"` yazının kaydırmanın hangi aralığında
  görüneceğini belirler. Kaydırmaya bağlı sayfa davranışı `src/page.js` içindedir.
- Yenilikler, ilkeler, indirme ve sorular opak sayfalardır (`.page`); ekrandayken 3B motor dinlenir.
- Konu ve program verisi derlemede uygulamanın kaynağından üretilir (`vite.config.js` > `appDataFiles`):
  `data/konular.json`, `data/programlar.bin`. Sayfadaki sayılar da oradan gelir (`{{veri:konu}}` gibi).

## Bağlantılar ve iletişim

GitHub hesabı kapandığı için depo, Releases, Issues ve GitHub Pages adresleri siteden çıkarıldı;
sitede GitHub'a giden hiçbir bağlantı yok. Uygulama bağlantıları `site.config.js` > `LINKS` içinde
durur. Şu an yalnızca `web` dolu (sitenin içindeki `uygulama/index.html`); diğerleri boş:

| Anahtar | Ne için |
|---|---|
| `web` | Web sürümü (iPhone/iPad de bunu kullanır) |
| `windows` | `.exe` kurucu |
| `android` | `.apk` paketi |
| `linux` | Pardus / Linux `.deb` veya `.AppImage` |
| `privacy` | Gizlilik notu |

Boş bir bağlantının düğmesi derlemede **"Yakında"** olarak, devre dışı çıkar; üç kurulum paketi de
boşken İndir bölümünde "bağlantılar taşınıyor" notu görünür. `web` boşken hero ve kapanış kartındaki
ana düğme "Tanıtımı izle" olur. Bir adres yazıp `npm run build` çalıştırınca düğmeler kendiliğinden gerçek
bağlantıya döner. Adres tam (`https://...`) ya da sitenin içinde bir yol (`uygulama/`) olabilir.

`index.html`'de bu bağlantılar `<a data-link="web">` biçimindedir; `vite.config.js` içindeki küçük
eklenti onları derlemede doldurur (`data-soon-label`, `data-empty="hide"`,
`<!--if-empty:...-->` ve `<!--if-set:...-->` desteklenir).

E-posta için **yer tutucu** var. `site.config.js` > `CONTACT.email` alanını doldurursan
altbilgideki "yakında eklenecek" yazısı `mailto:` bağlantısına dönüşür.

### Web sürümü bu siteyle birlikte yayınlanır

`public/uygulama/` klasöründe KampüsAI **1.72.0** web sürümü durur (388 dosya, ~21,5 MB). Vite bu
klasörü olduğu gibi `dist/uygulama/` altına kopyalar; tanıtım sitesiyle aynı yerde yayınlanır.
Uygulamanın service worker'ı ve manifest'i göreli (`./`) olduğu için yalnızca `/uygulama/` altında
çalışır, tanıtım sayfasına karışmaz.

Kaynak: yerel 1.72 kopyası `ders-asistani-1.36.0\publish-alposskee172`. Web dosyaları
(`index.html`, `manifest.webmanifest`, `sw.js`, `css`, `js`, `assets`, `tools/build-web.mjs`)
uygulamanın kendi betiğiyle derlendi:

```bash
node tools/build-web.mjs "C:/Users/alper/OneDrive/Masaüstü/kampusai-site/public/uygulama" --version 1.72.0
```

GitHub hesabı kapandığı için 1.72 kaynağında yapılan düzeltmeler (bu derlemede de var):

- `js/modules/about.js`: Hakkında sayfasındaki "Kaynak kod" ve "Geri bildirim" GitHub bağlantıları
  kaldırıldı; "kaynak kodu incelenebilir" ifadesi çıkarıldı.
- `js/modules/updates.js`: web sürümünde güncelleme denetimi GitHub'a istek atmaz; "Web sürümü,
  internete bağlıyken yeniden açıldığında kendiliğinden güncellenir" der. "Resmî GitHub sürümleri"
  bağlantısı kaldırıldı. `tools/updates-ui-check.mjs` testi bu davranışa göre güncellendi ve geçiyor.

Yeni bir sürüme geçerken yukarıdaki komutu yeni kaynaktan çalıştır, sonra `npm run build`. `DA_SERVER_URL` verilmeden derlendi; yapay zekânın
internet modu için kullanıcının kendi anahtarı ya da cihazdaki model gerekir.

## Video

`public/media/kampusai-film.mp4`: 80 sn, 1080×1920, H.264, ~17 MB. Afişi `kampusai-film-poster.jpg`,
girdaptaki kareleri `film-kareleri.jpg` (8×3). Bölüm ekrana gelince sessiz oynar, çıkınca durur; "Büyüt"
aynı videoyu sesli ve denetimli açar (`src/film.js`). Cloudflare parça (Range)
isteğini karşılamadığı için film akarken oynar; ileri sarılınca dosyanın tamamı bir kez inip bellekten oynatılır. Sahne düğmelerinin saniyeleri `index.html` > `data-seek`.
Cloudflare'de tek dosya 25 MiB'ı aşmamalı. Uygulama ekranları `public/media/arac/`, bağlantı paylaşım görseli
`public/media/paylasim.jpg` içindedir.

## Diğer betikler

- `src/intro.js`: açılış; oturumda bir kez oynar, kaydırma, tuş ya da "Geç" ile biter.
- `src/fx/smooth.js`: farede ataletli kaydırma (Lenis). `menu.js`: telefon menüsü. `interact.js`: Kendin dene ve sorular.
- Veri tasarrufu, hücresel ya da yavaş bağlantıda 3B sahne ziyaretçi düğmeye basarsa açılır, film kendiliğinden oynamaz.

## Diğer sayfalar

- `gizlilik.html`: `content/gizlilik.md` dosyasından derlemede üretilir (uygulamanın 1.72 gizlilik
  notu; iletişim satırı e-posta ve Instagram'a çevrildi). Metni değiştirmek için yalnızca o .md
  dosyasını düzenle.
- `404.html`: olmayan adreslerde gösterilir (`wrangler.toml` > `not_found_handling`).
- `robots.txt` ve `sitemap.xml`: derlemede `site.config.js` > `SITE.url`'den üretilir.

## Erişilebilirlik ve yedekler

- `prefers-reduced-motion: reduce` ya da WebGL2 yokken 3B kurulmaz: bütün yazılar ve uygulama ekranları düz akışta görünür.
- Kare süresi uzarsa motor çözünürlüğü düşürür.

Test için adres parametreleri: `?nowebgl` (3B'siz görünüm), `?sade-hareket` (hareket azaltma),
`?dusuk` (düşük kalite), `?bloomsuz`, `?giris` (açılışı yeniden oynat).

## Yayınlama

Site Cloudflare'de (Workers statik site barındırma, ücretsiz) yayında:
**https://kampusai.alperenayleon-67a.workers.dev**. Güncellemek için:

```bash
npm run deploy
```

Bu komut siteyi derler ve `wrangler.toml`'a göre `dist/` klasörünü yükler (ilk seferde
`npx wrangler login` ile Cloudflare'e giriş gerekir). Kurulum dosyaları Google Drive'da durur;
Drive'daki dosyanın paylaşım bağlantısını (`…/file/d/<ID>/view`) `site.config.js` > `LINKS`'e
yapıştırman yeterli, derleme onu doğrudan indirme adresine çevirir. Dosyaların "Bağlantıya sahip
olan herkes" ile paylaşılmış olması gerekir.

### Sitede Soru Asistanı denemesi

- 3B sahnesi `createScan()` (`src/worlds/props.js`).
- Kendin dene → **Soru Asistanı** sekmesi (src/fx/ocr-demo.js) sorunun fotoğrafını tarayıcıda okur ve konusunu
  tahmin eder. Fotoğraf internete gönderilmez. Uygulamanın sitedeki web sürümünden yalnız okunan dosyaları kullanır:
  `uygulama/assets/vendor/tesseract/` (OCR, ilk okumada ~5 MB), `uygulama/js/modules/soru-asistani-model.js`
  ve `uygulama/js/data/content-index.js`. Uygulamada bu yollar değişirse deneme "okunamadı" der, sayfanın geri kalanı
  etkilenmez.

### Canlı sistem durumu (`src/fx/telemetry.js`)

"Verin sende kalır" bölümündeki panel yalnız gerçek ölçüm gösterir:

- **Sunucu:** `site.config.js` > `STATUS.server` adresindeki yapay zekâ sunucusunun herkese açık
  `/health` ve `/durum` uçları. Panelde çevrimiçi durumu, gecikme, etkin model ve kota durumu görünür.
- **Sürüm:** sitenin kendi `surum.json` dosyası.
- **Bu cihaz:** WebGL2/WebGPU, WebAssembly SIMD (Soru Asistanı'nın internetsiz OCR'ı), işlemci, bellek
  ve çevrimdışı önbellek. Bu bilgiler yalnız ekranda hesaplanır, hiçbir yere gönderilmez.

Panel yalnız ekrandayken ve sekme açıkken 60 saniyede bir yenilenir. `STATUS.server` boş bırakılırsa
yalnız cihaz satırları dolar. Pardus/Linux kurulum adımları (`.linux-guide`) `LINKS.linux` doluyken
görünür; dosya adları sürümden üretilir.

### Yeni sürüm bildirimi (`/surum.json`)

Derleme `site.config.js` > `APP` bloğundan `dist/surum.json` üretir: sürüm, kısa notlar ve platform
başına indirme bağlantısı. Açık olan uygulama (1.73 ve sonrası) bu dosyaya açılıştan birkaç saniye
sonra ve 6 saatte bir bakar; sürüm kendisinden yeniyse "KampüsAI x.y.z çıktı" kartını gösterir.
`public/_headers` dosyası Windows/Android uygulamasının bu dosyayı okuyabilmesi için CORS izni verir.
İndirme bölümündeki sürüm, boyut ve SHA256 satırları da aynı bloktan gelir (`{{app:…}}`).

Bu bloğu elle değil uygulamanın yayın betiğiyle güncelle (`npm run release -- --surum x.y.z`,
uygulama klasöründe): betik paketleri hazırlar, Drive'a yüklediğini sorar, sonra bloğu yazıp siteyi
derler ve onay verirsen yayınlar. Yeni dosyaları Drive'a yüklemeden `APP.version`'ı yükseltme;
kullanıcılar bildirimi görür ama eski dosyayı indirir.

GitHub Pages artık kullanılamıyor. GitHub hesabı gerektirmeyen seçenekler:

- **Netlify Drop:** app.netlify.com/drop sayfasına `dist/` klasörünü sürükle-bırak.
- **Cloudflare Pages:** `npx wrangler pages deploy dist` (Cloudflare hesabıyla). Tek dosya sınırı
  25 MB; site ve tanıtım videosu bunun altında.
- **Vercel:** `npx vercel deploy dist --prod`.

Büyük kurulum dosyaları (APK, EXE) bu servislerin dosya sınırını aşabilir; onları ayrı bir
depolama alanına (ör. Cloudflare R2, Google Drive) koyup `LINKS` içine adreslerini yaz.

## Kaynaklar ve lisanslar

- Dünya dokusu: NASA Goddard Space Flight Center, *Blue Marble* (2002). Uygulamanın
  `assets/globe` klasöründen alındı; altbilgide kaynak olarak belirtilir.
- Logo ve tanıtım videosu: KampüsAI.
- Yazı tipleri (Fontsource ile pakete gömülü, SIL OFL): Archivo.
- Kütüphaneler: Three.js (MIT), GSAP (GSAP Standard License), Lenis (MIT), Vite (MIT).
