# KampüsAI 1.94.0 — Yeni bilgisayarda geliştirme

Bu klasör kurtarma yedeğinin test edilmiş çalışma kopyasıdır. Özgün kurtarma klasörü değiştirilmedi. Araçları kullanmak için **Gelistirme-Terminali.cmd** dosyasını aç. Bu terminal sistem PATH'ini değiştirmez.

- Web: npm run lint, npm test, npm run test:service-worker, npm run test:build-config ve npm run build. Web çıktısı dist\web konumundadır.
- Android: Proje Android 35, Java 21 ve Gradle 8.11.1 kullanır. Geliştirme terminalinden mobile\android klasöründe gradle --no-daemon :app:assembleDebug testDebugUnitTest çalıştırılabilir. Web kodu değiştiğinde önce mobile klasöründe npm run sync çalıştırarak Android web varlıklarını yenile.
- Windows: Projenin kilitli Electron sürümü 38.8.6'dır. Uygulamayı kaynak kopyadan açmadan önce güncel web çıktısını desktop\app içine kopyala; kurulu uygulamanın kullanıcı profili ve debug profili birbirinden ayrı kalmalıdır.
- npm bağımlılıkları kilit dosyalarına göre, kurulum kancaları kapalı biçimde kuruldu; Electron ve esbuild'in gereken çalıştırılabilir paketleri doğrulandı. Yalnızca varlık yeniden üretimi için gereken sharp ayrıca denenmedi.
- Burada yayın, üretim hesabı oturumu veya Android yayın anahtarı kurulmadı. Yerel test APK'sı aynı imzayla imzalanmadıkça mağaza/itch.io sürümünün üzerine güncelleme değildir.
