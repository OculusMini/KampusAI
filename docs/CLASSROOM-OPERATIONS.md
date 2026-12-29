# Kurulum, test ve mevcut adrese yayın

Üretim adresi: https://kampusai.alperenayleon-67a.workers.dev/ . Kurulum dosyaları https://alposquix.itch.io/kampusai üzerinden yayımlanır. GitHub Actions kullanılmaz. Ana AI modelini değiştirmek veya yeniden indirmek bu özelliğin koşulu değildir; mevcut Ollama veya llama-server modeli kullanılabilir.

> 1.99.3: Ortak yapay zekâ istasyonu (masaüstü ve bağımsız Linux) kaldırıldı.

## Araştırma ölçümleri

Bilimsel denetim alanı öğretmenin onayladığını beyan ettiği en fazla on soruluk JSON kümesini içe aktarır. İlk taslak ve son yanıt yalnız bu açık çalışma sırasında yerelde saklanır. Öğretmen iki yanıtı ayrı puanlayınca hata oranları hesaplanır. Otomatik işaretler öğretmen puanının yerine geçmez. Sonuçlar küçük örneklem, seçili model, kaynak ve kural kapsamıyla sınırlıdır.

Tanısal modda başlangıç kapsamı net kuvvet, mol hesabı ve kg–g dönüşümüdür. Genel konu testi entegrasyonu yalnız açık yön ve sayı içeren net kuvvet sorularını otomatik eşler; diğer sorularda öz değerlendirme açılır. İlk hata hipotezi ile sonraki farklı sayılı sorudaki aynı hata türü karşılaştırılır. Deneme kayıtları ve onaysız kayıtlar hariç tutulur; doğru çözülen sonraki sorular da paydada yer alır. Gruplar kullanıcı seçimine dayalıdır; nedensel etki iddiası kurulmaz. Ölçme kayıtları `research` deposunda, otomatik eşitlemeden ayrı tutulur.

## Yerel CI/CD

```powershell
# Playwright'ın bulunduğu node_modules yolunu ortamda NODE_PATH olarak ver.
node tools/release-classroom.mjs --version 1.78.0
# İmza anahtarının yolu ve parolası ortamdan sağlanınca:
node tools/release-classroom.mjs --version 1.78.0 --build
```

`--build` için önceden hazırlanmış Debian 12 SSH derleyicisini KAMPUSAI_LINUX_HOST, KAMPUSAI_LINUX_USER, KAMPUSAI_LINUX_PORT, KAMPUSAI_LINUX_KEY ve KAMPUSAI_LINUX_KNOWN_HOSTS ortam değişkenleriyle belirt. SSH anahtar dosyasının izinleri OpenSSH gereksinimlerini karşılamalıdır. Sunucu kimliği önceden güvenilir şekilde doğrulanıp known_hosts dosyasına eklenmiş olmalıdır; otomatik host anahtarı kabul edilmez. Derleyicide Node.js 22, Linux bağımlılıkları, FUSE, Xvfb ve paket kurulumuna izinli yerel derleme kullanıcısı bulunmalıdır.

`tools/build-linux-remote.py` yalnız gerekli uygulama kaynaklarını aktarır; `tools/build-linux.sh` ile DEB/AppImage üretir, iki paketi DA_SMOKE_OUT ile çalıştırır, OCR ve sürümü kontrol eder, dosyaları geri indirip SHA256 değerlerini doğrular. Linux sonuçları checks.json dosyasına otomatik yazılır. Fiziksel Pardus veya Android testi yapılmış olarak işaretlenmez. Betik sertifika/SSH anahtarı içeriğini veya Android parolasını yazdırmaz.

```powershell
# Resmî butler ile daha önce onaylanan oturum kullanılır.
$env:KAMPUSAI_BUTLER = 'C:\araclar\butler\butler.exe'
node tools/release-classroom.mjs --version 1.78.0 --publish
```

Yayın geçidi kaynak değişimini ve dört paket kontrolünü doğrular. itch.io'ya yükler, yeniden indirir, SHA256 ile karşılaştırır, mevcut sitenin sürümünü günceller ve Cloudflare'e yayımlar. Eksik Linux paketi veya uyumsuz indirme yayını engeller. Varsayılan komut üretimi değiştirmez. `--publish` önceki yetkilendirmeyle yayın işlemini somut olarak başlatır.
