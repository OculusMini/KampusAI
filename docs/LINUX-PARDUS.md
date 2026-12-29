# Linux ve Pardus yayını

Hedef mimari x86-64 (amd64). Pardus/Debian ailesinde `.deb`, diğer Linux masaüstlerinde AppImage kullanılır. Paketler Debian 12 üzerinde hazırlanır; böylece yerel motor yeni bir sistemin glibc sürümüne bağlanmaz. Pardus fiziksel cihaz doğrulaması ayrıca yapılmalıdır.

## Derleme

Debian 12 sanal makinesinde Node.js 22 ve aşağıdaki paketler gerekir:

```sh
sudo apt-get install build-essential cmake ninja-build git libvulkan-dev glslc \
  libgtk-3-0 libnotify4 libnss3 libxss1 libxtst6 xdg-utils libatspi2.0-0 \
  libuuid1 libsecret-1-0 libasound2 libgbm1 libdrm2 libgomp1 libfuse2 xvfb dbus-x11
node tools/build-web.mjs desktop/app --version 1.77.0
bash tools/build-linux.sh ../releases/1.77.0 b11707
```

`desktop/package-lock.json` ile Electron sürümü sabitlenir. `tools/llama-linux.sh` Vulkan ve işlemci arka uçlarını, taşınabilir x86-64 varyantlarını ve MIT lisansını paketler. Büyük dil modeli ağırlıkları pakete eklenmez; kullanıcı ilk kurulumda modelini indirir. Sonrasında cihaz modeli internet olmadan çalışabilir.

## Kurulum ve açılış

```sh
sudo apt install ./KampusAI-1.77.0-pardus-amd64.deb
kampusai
```

AppImage dosyasına çalıştırma izni verip aç:

```sh
chmod +x KampusAI-1.77.0-x86_64.AppImage
./KampusAI-1.77.0-x86_64.AppImage
```

FUSE bulunmuyorsa `--appimage-extract-and-run` seçeneğiyle açılabilir. Chromium güvenlik alanını kapatan bir başlatıcı eklenmez. Masaüstü kimliği `kampusai.desktop`, çalıştırılabilir dosya ve StartupWMClass `kampusai` olarak eşleşir.

## Doğrulama ve yayın

- `.deb` paket sürümünü, amd64 mimarisini, bağımlılık çözümünü ve kurulumunu kontrol et.
- Hem kurulu uygulamayı hem AppImage'ı `DA_SMOKE_OUT` ile çalıştır. IndexedDB, yerel varlıklar, gömülü motor, gerçek OCR ve mobil/masaüstü arayüz denetimlerini kaydet.
- Dört platform paketini mevcut itch.io projesine yükle. `butler fetch` veya herkese açık indirme sayfasından tekrar indir; paketlerin SHA256 ve boyutlarını karşılaştır.
- `tools/yayinla.mjs --sadece-site` için Windows/Android indirmelerine ek olarak `--linux-link`, `--linux-deb-indirilen` ve `--linux-appimage-indirilen` yollarını ver. Site sürümü bütün bu paketler doğrulandıktan sonra yükselir.

Yazı tipleri internetten çağrılmaz: `assets/vendor/fonts/` içindeki Plus Jakarta Sans ve JetBrains Mono, OFL lisanslarıyla birlikte dağıtılır. Mevcut IndexedDB, depolama yedeği ve Capacitor köprüleri değiştirilmez.
