// KampüsAI tanıtım sitesi: bağlantılar, iletişim ve 3B model yolları tek yerde.
// Bu dosya hem Vite (index.html'deki data-link bağlantıları) hem de tarayıcı kodu tarafından okunur.

// GitHub hesabı kapandığı için (Kasım 2026) depo, Releases ve GitHub Pages adresleri kaldırıldı.
// Boş bırakılan bağlantının düğmesi "Yakında" olarak, devre dışı görünür. Yeni adres belli olunca
// buraya yazman yeterli: tam adres ('https://...') ya da sitenin içindeki bir yol ('uygulama/').
export const LINKS = {
  // Web uygulaması (iPhone/iPad de bunu kullanır) public/uygulama/ altında.
  // index.html açıkça yazılı ki geliştirme sunucusu da (npm run dev) klasörü bulsun.
  web: 'uygulama/index.html',
  // Kurulum dosyaları itch.io'da ücretsiz ve herkese açık yayımlanır.
  // Kalıcı proje indirme adresini kullan; süreli CDN bağlantılarını buraya yazma.
  windows: 'https://alposquix.itch.io/kampusai#download',
  android: 'https://alposquix.itch.io/kampusai#download',
  linux: 'https://alposquix.itch.io/kampusai#download', // Pardus / Linux: .deb veya .AppImage
  privacy: 'gizlilik.html', // content/gizlilik.md'den üretilen sayfa
};

// Sitenin yayın adresi (sonda / ile): paylaşım önizlemesi, canonical, robots.txt ve sitemap.xml bunu kullanır.
export const SITE = {
  url: 'https://kampusai.alperenayleon-67a.workers.dev/',
};

// Uygulamanın yayındaki sürümü → derlemede /surum.json olur. Açık olan uygulama bu dosyaya bakar;
// buradaki sürüm kendi sürümünden yeniyse güncelleme kartını gösterir. İndirme bölümündeki
// paket boyutları ve SHA256 satırları `files`'tan gelir.
// Yeni sürümü itch.io'ya yükleyip indirmelerini doğrulamadan yükseltme. Uygulamadaki tools/yayinla.mjs bu bloğu kendisi yazar.
// <uygulama-surumu>
export const APP = {
  "version": "1.99.5",
  "date": "2026-12-27",
  "notes": [
    "Deney Laboratuvarı sadeleşti",
    "Arayüz yumuşadı",
    "Yan menü telefonda bütün ekranı kaplamaz",
    "Telefonda birbirine çok yakın veya küçük kalan düğme ve bağlantılar büyütüldü, araları açıldı"
  ],
  "files": [
    { "platform": "windows", "name": "KampusAI.exe", "bytes": 120200859, "sha256": "d1d7df159cab7ec92d509885455bebfbd33e4daf309137c40c99de0c60fa8968" },
    { "platform": "android", "name": "KampusAI.apk", "bytes": 41359043, "sha256": "dba6f0b48b37f75fa62bd8869fc3c9e55faf8ff0979cde11adb45ba133c926a7" },
    { "platform": "linux", "format": "deb", "name": "KampusAI.deb", "bytes": 129426492, "sha256": "1eb2169ee0d0914bc3a2d19680132b4f4475c5f99f38e0fb6fd7c968c2dab5f6" },
    { "platform": "linux", "format": "appimage", "name": "KampusAI.AppImage", "bytes": 166978313, "sha256": "2e90f57484de244f39ee04b4f7081f41cef25c3457c57b9247ed828f3b9f2d8c" }
  ]
};
// </uygulama-surumu>

// Canlı sistem durumu paneli (src/fx/telemetry.js): yapay zekâ sunucusunun herkese açık /health ve /durum
// uçlarını okur (kişisel bilgi yok). Boş bırakılırsa panel yalnız ziyaretçinin cihaz uyumluluğunu gösterir.
export const STATUS = {
  server: 'https://ders-asistani.alperenayleon-67a.workers.dev',
};

// Altbilgideki iletişim bağlantıları; boş bırakılan satır gösterilmez.
export const CONTACT = {
  email: 'alperenayleon@gmail.com',
  instagram: 'AlposquiX', // kullanıcı adı, @ olmadan
};

// 3B modeller. `url: null` ise model kodla (temel geometrilerle) kurulur.
// Kendi GLB/GLTF dosyanı kullanmak için dosyayı public/models/ içine koy ve url'yi
// 'models/dosya-adi.glb' yap. Model, prosedürel modelin boyutuna otomatik ölçeklenir;
// `scale`, `position` ve `rotation` ([x, y, z], radyan) yalnızca GLB modellere ince ayar yapar.
// Ayrıntılar: README.md > "3B modelleri değiştirme".
export const MODELS = {
  // Tanıtım videosu, adı `screenMesh` olan ağın (mesh) yüzeyine VideoTexture olarak basılır.
  laptop: { url: null, screenMesh: 'Screen', scale: 1, position: [0, 0, 0], rotation: [0, 0, 0] },
  phone: { url: null, scale: 1, position: [0, 0, 0], rotation: [0, 0, 0] },
  beaker: { url: null, scale: 1, position: [0, 0, 0], rotation: [0, 0, 0] },
  dna: { url: null, scale: 1, position: [0, 0, 0], rotation: [0, 0, 0] },
  orb: { url: null, scale: 1, position: [0, 0, 0], rotation: [0, 0, 0] },
};

export const MEDIA = {
  promoVideo: 'media/kampusai-tanitim.mp4',
  promoPoster: 'media/kampusai-tanitim-poster.jpg',
  // 90 sn'lik dikey (9:16) 1.78 tanıtımı: 3B telefonun ekranında ve büyük oynatıcıda oynar.
  // Kaynağı C:\Users\alper\kampusai-tanitim-video (Remotion); buradaki 720×1280 web sürümüdür.
  reelVideo: 'media/kampusai-tanitim-dikey.mp4',
  reelPoster: 'media/kampusai-tanitim-dikey-poster.jpg',
  // NASA Blue Marble (2002), uygulamanın assets/globe klasöründen.
  earthTexture: 'textures/earth-nasa-2048.jpg',
  brandMark: 'brand/mark.png',
};
