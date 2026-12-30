# Dağıtım: imza, güncelleme ve doğrulama

## Tek doğrulama kapısı

Bütün platformlar aynı sırayı izler. Bir adım kalırsa sonraki adıma geçilmez.

1. `npm run lint`, `npm run type-check`, `npm test`
2. `npm run test:build-config`, `npm run test:service-worker`, `npm run build`
3. `npm run test:security-ui`, `npm run test:all-features-ui`, `npm run test:audit-web`
4. `npm run release -- --surum x.y.z`: web, Windows ve Android paketleri. Windows paketi `DA_SMOKE_OUT` ile gerçekten açılır, imzası okunur; APK imzası ve içeriği denetlenir.
5. `releases/<sürüm>/checks.json` ve `SHA256SUMS.txt` paketlerin sonucunu ve özetini taşır.
6. Yayın yalnız bu dosyalardaki özetlerle aynı olan paketlerle yapılır. İndirme bağlantısı da yayından önce indirilip karşılaştırılır.

## GitHub yayını

Son sürümler GitHub Releases sayfasından indirilir; site ve itch.io yayını şimdilik durduruldu.

1. `CHANGELOG.md` bölümünü yaz, sonra `Yayinla-KampusAI.cmd --build-only` ile dört paketi hazırla ve doğrula.
2. `node tools/github-yayin.mjs x.y.z`: paketleri `releases/x.y.z/github/` klasörüne yayın adlarıyla koyar, sürüm notlarını ve `surum.json` dosyasını yazar. Doğrulama eksikse durur.
3. GitHub'da `vx.y.z` etiketiyle sürümü oluştur, klasördeki paketleri yükle ve yayımla.

   Yalnız Windows ve Android yayını: 1. adımda `--build-only --no-linux`, 2. adımda `--linux-surumu <son Linux sürümü>` ekle.
4. `surum.json` dosyasını **en son** gönder: açık uygulamalar yeni sürüm kartını bundan sonra görür.

## Windows imzası

Kurulum dosyası bugün **imzasız**. Windows ilk açılışta "bilinmeyen yayıncı" uyarısı gösterebilir.

Kod imzalama sertifikası alınınca (`.pfx`) kodda değişiklik gerekmez; electron-builder iki ortam değişkenini okur:

- `WIN_CSC_LINK`: `.pfx` dosyasının depo dışındaki yolu
- `WIN_CSC_KEY_PASSWORD`: sertifika parolası

Değerleri yalnız o terminal oturumunda ver. Depoya, `.env` dosyasına, günlüğe veya ZIP'e yazma. Parola komut geçmişinde kalmasın diye elle sor:

```powershell
$env:WIN_CSC_LINK = "D:\guvenli\kampusai.pfx"
$env:WIN_CSC_KEY_PASSWORD = [Net.NetworkCredential]::new("", (Read-Host "Parola" -AsSecureString)).Password
```

Denetim: `node tools/signature-check.mjs <dosya.exe>`. `WIN_CSC_LINK` verildiyse, `KAMPUSAI_IMZA_ZORUNLU=1` ise veya `--zorunlu` yazıldıysa geçerli imza olmadan yayın durur. Bozuk imza her zaman durdurur.

Android anahtarı ve parolası da depo dışındadır (`KAMPUSAI_KEYSTORE`, `KAMPUSAI_KEYSTORE_PASS`).

## Güncelleme bildirimi

Uygulama GitHub deposundaki `surum.json` dosyasını okur (`js/modules/update-notice.js`). Kart; yenilikleri, paket boyutunu, SHA-256 değerini ve yedek hatırlatmasını gösterir. "İndirdiğim dosyayı kontrol et" seçilen dosyayı cihazda bu değerle karşılaştırır; dosya hiçbir yere gönderilmez. Bu denetim indirmenin bozulmadığını gösterir; dijital imzanın yerini tutmaz.

## Otomatik güncelleme

`desktop/updates.js` hazır, ama kapalıdır. Tek anahtar `desktop/package.json` içindeki `kampusaiAutoUpdate` değeridir. Açmadan önce: Windows paketi imzalı olmalı ve electron-builder için bir yayın kaynağı tanımlanmalıdır. Bütün güncelleme mesajları yalnız uygulamanın kendi penceresinden kabul edilir.
