const number = new Intl.NumberFormat("tr-TR");
const format = value => Number.isSafeInteger(value) && value >= 0 ? number.format(value) : "—";
const escape = value => String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
const card = (title, stat, note) => '<article class="metric"><h2>' + escape(title) + '</h2><strong>' + format(stat) + '</strong><p>' + escape(note) + '</p></article>';
const detail = (label, value) => "<div><dt>" + escape(label) + "</dt><dd>" + format(value) + "</dd></div>";
const stamp = value => typeof value === "string" && Number.isFinite(Date.parse(value))
  ? new Intl.DateTimeFormat("tr-TR", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Istanbul" }).format(new Date(value)) : "";
const platformNames = { android: "Android", ios: "iPhone / iPad", windows: "Windows", linux: "Pardus / Linux", mac: "macOS", web: "Web", other: "Diğer" };
const kindNames = { text: "Yazılı soru", photo: "Fotoğraflı soru", lesson: "Konu anlatımı isteği" };
const statusText = {
  connected: "Bağlı",
  missing: "Hesap bağlantısı gerekli",
  unavailable: "Şu anda yanıt alınamıyor",
  timeout: "itch.io yanıt süresi doldu",
  limited: "itch.io istek sınırına ulaşıldı",
  storage: "Bağlantı kaydına erişilemiyor",
  invalid: "Anahtar reddedildi",
  permission: "İstatistik okuma izni gerekli",
  project: "Bu hesapta KampüsAI projesi bulunamadı",
};
const feedback = {
  connected: "itch.io bağlantısı doğrulandı ve kaydedildi.",
  removed: "Kaydedilen itch.io bağlantısı kaldırıldı.",
  invalid: "Anahtar kabul edilmedi. KampüsAI projesini yöneten itch.io hesabındaki API anahtarını kopyala.",
  permission: "itch.io bu anahtarla proje listesini okumaya izin vermedi. Anahtarın profile:games yetkisini kontrol et.",
  project: "Bu anahtarın erişebildiği itch.io projelerinde AlposquiX / KampüsAI bulunamadı.",
  unavailable: "itch.io API’sinden geçerli bir yanıt alınamadı. Daha sonra tekrar dene.",
  timeout: "itch.io zamanında yanıt vermedi. Tekrar dene.",
  limited: "itch.io istek sınırına ulaşıldı. Birkaç dakika sonra tekrar dene.",
  storage: "Bağlantı kaydedilemedi. Panelin bağlantı deposuna erişilemiyor.",
};
const metrics = (rows, labels) => rows.map(item => detail(labels[item.name] ?? item.name, item.count)).join("");

function chart(rows, field, label) {
  if (!rows?.length) return '<p class="empty">Bu tarih aralığında kayıt yok.</p>';
  const recent = rows.slice(-14);
  const max = Math.max(1, ...recent.map(day => day[field] || 0));
  return '<ol class="history-chart" aria-label="' + escape(label) + '">' + recent.map(day => {
    const height = Math.max(0, Math.min(10, Math.round(10 * (day[field] || 0) / max)));
    return '<li><span class="bar" data-size="' + height + '" aria-hidden="true"></span><span class="bar__value">' + format(day[field]) +
      '</span><time datetime="' + escape(day.day) + '">' + escape(String(day.day).slice(5).split("-").reverse().join(".")) + '</time></li>';
  }).join("") + '</ol>';
}
function history(rows, headings, keys) {
  if (!rows?.length) return "";
  return '<div class="data-table"><table><thead><tr>' + headings.map(name => "<th scope=\"col\">" + escape(name) + "</th>").join("") +
    "</tr></thead><tbody>" + rows.map(row => '<tr><th scope="row">' + escape(row.day) + "</th>" +
      keys.map(key => "<td>" + format(row[key]) + "</td>").join("") + "</tr>").join("") + "</tbody></table></div>";
}
function releaseTable(release) {
  if (!release?.files?.length) return '<p class="empty">Yayın kaynağına ulaşılamıyor.</p>';
  return '<div class="data-table"><table><thead><tr><th scope="col">Dosya</th><th scope="col">Boyut</th><th scope="col">SHA-256</th></tr></thead><tbody>' +
    release.files.map(file => '<tr><th scope="row">' + escape(file.name) + "</th><td>" +
      (file.bytes === null ? "—" : number.format(Math.round(file.bytes / 1048576)) + " MB") + '</td><td><code>' +
      escape(file.sha256 || "—") + "</code></td></tr>").join("") + "</tbody></table></div>";
}

export function dashboard({ ai, contributions: list, downloads, itch = {}, release }, result) {
  const today = ai?.today;
  const report = itch.data || {};
  const connectState = statusText[itch.status] ?? statusText.unavailable;
  return '<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<meta name="color-scheme" content="dark"><title>KampüsAI Yönetim</title><link rel="stylesheet" href="/panel.css"></head><body>' +
    '<main><header class="masthead"><a class="brand" href="https://kampusai.alperenayleon-67a.workers.dev/">Kampüs<span>AI</span></a>' +
    '<nav aria-label="Panel işlemleri"><a href="/">Yenile</a><a href="/rapor.csv">CSV indir</a><a href="/veri">JSON</a>' +
    '<form action="/cikis" method="post"><button type="submit">Çıkış yap</button></form></nav></header>' +
    '<section class="intro"><h1>Yönetim paneli</h1></section><nav class="section-links" aria-label="Veri bölümleri">' +
    '<a href="#indirme">İndirmeler</a><a href="#kullanim">Yapay zekâ</a><a href="#katki">Eğitim katkıları</a><a href="#yayin">Yayın</a><a href="#baglantilar">Bağlantılar</a><a href="/ogretmenler">Öğretmen başvuruları</a></nav>' +
    '<div class="metrics">' + card("Toplam indirme", downloads, connectState) +
    card("Bugün yapay zekâ kullanan kurulum", today?.devices, "KampüsAI sunucusu") +
    card("Toplam eğitim katkısı", list?.total, list ? "Gönüllü olarak gönderilen katkılar" : "Katkı kaynağına ulaşılamıyor") + '</div>' +
    '<section class="panel section-panel" id="indirme"><header><h2>İndirmeler ve mağaza trafiği</h2><p>itch.io · KampüsAI</p></header><dl class="details">' +
    detail("Toplam paket indirmesi", downloads) + detail("itch.io proje sayfası görüntülemesi", report.views) +
    '</dl><p>' + escape(report.checkedAt ? "Son başarılı ölçüm · " + stamp(report.checkedAt) : connectState) +
    '</p><a href="#baglantilar">itch.io bağlantısını yönet</a></section>' +
    '<section class="panel section-panel" id="kullanim"><header><h2>Yapay zekâ kullanımı</h2><p>KampüsAI sunucusunu kullanan cihazlar ve istekler</p></header>' +
    '<div class="panels"><div><h3>Son 14 kayıtlı gün</h3>' + chart(ai?.days, "devices", "Günlük etkin kurulum") +
    '<details><summary>Günlük istek ve kurulum tablosu</summary>' + history(ai?.days, ["Gün", "Kurulum", "İstek", "Yanıt"], ["devices", "requests", "answers"]) + '</details>' +
    '</div><dl class="details">' + detail("Bugün kabul edilen istek", today?.requests) + detail("Yanıtı başlayan istek", today?.answers) +
    detail("Hatalı dönen istek", today?.errors) + detail("Kota nedeniyle reddedilen", today?.limited) + detail("Yedek modele geçen", today?.fallback) +
    detail("Başarılı yanıta başlama ortalaması (ms)", today?.averageResponseMs) + '</dl></div>' +
    '<div class="panels"><section><h3>Platforma göre kurulum</h3>' + (ai?.byPlatform?.length ? '<dl class="details">' + metrics(ai.byPlatform, platformNames) + '</dl>' : '<p>Bugün platform kaydı yok.</p>') +
    '</section><section><h3>Modele göre yanıt</h3>' + (ai?.byModel?.length ? '<dl class="details">' + metrics(ai.byModel, {}) + '</dl>' : '<p>Bugün model yanıtı yok.</p>') + '</section></div>' +
    '<p>Etkin kurulum sayısı çevrimiçi KampüsAI sunucusuna ulaşan cihazları kapsar. Yanıt süresi, sağlayıcıdan yanıt başlığı gelene kadar ölçülür.</p></section>' +
    '<section class="panel section-panel" id="katki"><header><h2>Eğitim katkıları</h2><p>İnceleme durumu ve son 30 gün</p></header><div class="panels"><div><h3>Günlük katkı</h3>' +
    chart(list?.days, "count", "Günlük eğitim katkısı") + '<details><summary>Günlük katkı tablosu</summary>' + history(list?.days, ["Gün", "Katkı"], ["count"]) + '</details></div>' +
    '<dl class="details">' + detail("Son 30 gündeki katkı", list?.last30) + detail("İnceleme bekliyor", list?.pending) + detail("Doğrulandı", list?.verified) +
    detail("Eğitime alınmadı", list?.rejected) + '</dl></div><div class="panels"><section><h3>Katkı türü</h3>' +
    (list?.byKind?.length ? '<dl class="details">' + metrics(list.byKind, kindNames) + '</dl>' : '<p>Tür kaydı yok.</p>') +
    '</section><section><h3>Sınıf düzeyi</h3>' + (list?.byGrade?.length ? '<dl class="details">' + metrics(list.byGrade, { 9: "9. sınıf", 10: "10. sınıf", 11: "11. sınıf", 12: "12. sınıf" }) + '</dl>' : '<p>Sınıf kaydı yok.</p>') + '</section></div></section>' +
    '<section class="panel section-panel" id="yayin"><header><h2>Yayındaki sürüm</h2><p>' + escape([release?.version, release?.date].filter(Boolean).join(" · ") || "Sürüm bilgisi bekleniyor") +
    '</p></header>' + releaseTable(release) + '<a href="https://alposquix.itch.io/kampusai#download" target="_blank" rel="noopener">Yayındaki paketleri aç</a></section>' +
    '<section class="panel section-panel" id="baglantilar"><header><h2>Veri bağlantıları</h2></header><div class="connection-list">' +
    '<span>AI sunucusu <b>' + (ai ? "Bağlı" : "Erişilemiyor") + '</b></span><span>Eğitim katkıları <b>' + (list ? "Bağlı" : "Erişilemiyor") +
    '</b></span><span>Sürüm kaydı <b>' + (release ? "Bağlı" : "Erişilemiyor") + '</b></span><span>itch.io <b>' + escape(connectState) + '</b></span></div>' +
    (Object.hasOwn(feedback, result) ? '<p class="notice" role="status">' + escape(feedback[result]) + '</p>' : "") +
    '<form class="connection-form" action="/baglantilar/itch" method="post"><label for="itchKey">itch.io API anahtarı</label>' +
    '<input id="itchKey" name="apiKey" type="password" autocomplete="off" maxlength="512" required>' +
    '<div><button type="submit">' + (itch.status === "connected" ? "Bağlantıyı güncelle" : "itch.io’yu bağla") +
    '</button> <a href="https://itch.io/api-keys" target="_blank" rel="noopener">itch.io anahtar ayarları ↗</a></div>' +
    '<p>Anahtar şifreli saklanır. Varsa <code>profile:games</code> yetkili anahtarı kullan. itch.io hesap ayarlarından alınan genel anahtarın yetkisi hesabın tamamını kapsar.</p></form>' +
    (report.checkedAt ? '<form class="connection-form" action="/baglantilar/itch/kaldir" method="post"><div><button type="submit">Kaydedilen bağlantıyı kaldır</button></div></form>' : "") +
    '</section></main></body></html>';
}

export function reportCsv(data) {
  const cell = value => {
    const safe = String(value ?? "");
    return '"' + (/^[=+\-@\t\r]/.test(safe) ? "'" : "") + safe.replaceAll('"', '""') + '"';
  };
  const rows = [["Kaynak", "Alan", "Gün", "Değer"]];
  const add = (source, name, day, value) => rows.push([source, name, day, value]);
  add("itch.io", "Toplam indirme", data.itch.data?.checkedAt, data.downloads);
  add("itch.io", "Görüntüleme", data.itch.data?.checkedAt, data.itch.data?.views);
  for (const row of data.ai?.days || [])
    for (const [key, label] of [["devices", "Kurulumlar"], ["requests", "İstekler"], ["answers", "Yanıtlar"]]) add("Yapay zekâ", label, row.day, row[key]);
  for (const [key, label] of [["errors", "Hatalar"], ["limited", "Kota"], ["fallback", "Yedek model"], ["averageResponseMs", "Yanıta başlama (ms)"]])
    add("Yapay zekâ", label, data.ai?.today?.day, data.ai?.today?.[key]);
  for (const row of data.ai?.byPlatform || []) add("Platform", platformNames[row.name] || row.name, data.ai.today.day, row.count);
  for (const row of data.ai?.byModel || []) add("Model", row.name, data.ai.today.day, row.count);
  for (const [key, label] of [["total", "Toplam"], ["pending", "Bekleyen"], ["verified", "Doğrulanan"], ["rejected", "Reddedilen"]])
    add("Katkılar", label, "", data.contributions?.[key]);
  for (const row of data.contributions?.days || []) add("Katkılar", "Günlük", row.day, row.count);
  for (const row of data.contributions?.byKind || []) add("Katkı türü", kindNames[row.name] || row.name, "", row.count);
  for (const row of data.contributions?.byGrade || []) add("Sınıf düzeyi", row.name, "", row.count);
  for (const file of data.release?.files || []) add("Yayın " + data.release.version, file.name, data.release.date, file.sha256);
  return "\ufeff" + rows.map(row => row.map(cell).join(",")).join("\r\n");
}

export function signIn(message) {
  return '<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>KampüsAI Yönetim Girişi</title><link rel="stylesheet" href="/giris.css"></head><body><main class="login-shell">' +
    '<section class="panel"><a class="brand" href="/">Kampüs<span>AI</span></a>' +
    '<h1>Yönetim girişi</h1><form action="/giris" method="post">' +
    '<label for="username">Kullanıcı adı</label><input id="username" name="username" type="text" maxlength="40" required autocomplete="username" autocapitalize="off" spellcheck="false">' +
    '<label for="password">Şifre</label><input id="password" name="password" type="password" maxlength="128" required autocomplete="current-password">' +
    (message ? '<p role="alert">' + escape(message) + '</p>' : '') +
    '<button type="submit">Panele gir</button></form></section></main></body></html>';
}
