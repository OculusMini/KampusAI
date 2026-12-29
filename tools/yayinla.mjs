#!/usr/bin/env node
// yayinla.mjs — yeni sürümü tek komutla bu bilgisayarda hazırlar (kapanan GitHub Actions'ın yerine)
//
//   npm run release -- --surum 1.73.0
//
// Sırasıyla:
//   1. Sürüm numarasını yazar: package.json, desktop/package.json, js/version.js,
//      mobile/android/app/build.gradle (versionName; versionCode = 1·100000 + 73·100 + 0 = 107300)
//   2. Testler: npm test + lint (NODE_PATH'te Playwright varsa v1.73 ve tüm ekran arayüz testleri de)
//   3. Web sürümü → tanıtım sitesinin public/uygulama klasörü
//   4. Windows kurulumu (electron-builder) + paketlenmiş uygulamanın açılış testi
//   5. Android APK (Gradle) + kalıcı yayın anahtarıyla imza; imza önceki sürümle aynı mı denetlenir
//      (farklı anahtarla imzalanan APK eski uygulamanın üzerine kurulmaz, öğrenci verisi kaybolur)
//   6. releases/<sürüm>/: exe, apk, SHA256SUMS.txt, checks.json, test günlüğü
//   7. Sürüm klasöründeki EXE/APK dosyalarını itch.io/alposquix hesabının KampüsAI projesine yükle.
//   8. itch.io'dan tarayıcıyla indirilen paketleri (veya eski Drive bağlantılarını) SHA256 ile doğrular. Sonra site.config.js APP bloğunu
//      (sürüm, notlar, boyut, SHA256) yazar, siteyi derler, bir kez daha sorar ve onay verirsen
//      Cloudflare'e yayınlar (npm run deploy). Açık uygulamalar bundan sonra "yeni sürüm" kartını görür.
//
// Android imza anahtarı hiçbir dosyaya yazılmaz; çalıştırırken ortam değişkeniyle verilir:
//   $env:KAMPUSAI_KEYSTORE = "D:\anahtarlar\kampusai.jks"
//   $env:KAMPUSAI_KEYSTORE_PASS = "…"            (isteğe bağlı: $env:KAMPUSAI_KEY_ALIAS, varsayılan kampusai)
// Verilmezse APK adımı atlanır, diğer adımlar sürer.
//
// Seçenekler:
//   --atla testler,web,windows,android,site   adımları atlar
//   --windows-link <bağlantı>  --android-link <bağlantı>
//                     itch.io proje indirme sayfası veya eski Drive paylaşım bağlantısı
//   --windows-indirilen <dosya> --android-indirilen <dosya>
//                     itch.io'nun herkese açık sayfasından tarayıcıyla indirilen dosyalar (geçici CDN adresini siteye yazma)
//   --linux-link <itch.io proje adresi>
//   --linux-deb-indirilen <.deb> --linux-appimage-indirilen <.AppImage>
//                     Linux bağlantısı açıksa aynı sürümün iki Linux paketi de doğrulanır.
//   --sadece-site     derleme yapmaz; releases/<sürüm>/ içindeki dosyalarla yalnız siteyi günceller
//   --site-taslagi    yalnızca site kopyasını derler; indirme kontrolü ve yayın yapılmaz (ayrı --site gerekir)
//   --site <klasör>   tanıtım sitesi (varsayılan: KampusAI/site)
//   --evet            soruların hepsini "evet" sayar (Cloudflare'e yayın dahil)
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import readline from "node:readline/promises";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { downloadNames } from "./download-names.mjs";
import { readSignature } from "./signature-check.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const WIN = process.platform === "win32";
const argv = process.argv.slice(2);
const opt = (name, def = "") => { const i = argv.indexOf("--" + name); return i > -1 && argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : def; };
const flag = (name) => argv.includes("--" + name);

const VERSION = opt("surum");
const SKIP = new Set(opt("atla").split(",").map((s) => s.trim()).filter(Boolean));
const ONLY_SITE = flag("sadece-site");
const SITE_DRAFT = flag("site-taslagi");
const YES = flag("evet");
const SITE = path.resolve(opt("site", path.join(ROOT, "site")));
const RELEASES = path.join(ROOT, "releases", VERSION);
const EXE = "KampusAI-Kurulum-" + VERSION + ".exe", APK = "KampusAI-" + VERSION + ".apk";
const DEB = "KampusAI-" + VERSION + "-pardus-amd64.deb", APPIMAGE = "KampusAI-" + VERSION + "-x86_64.AppImage";

const say = (s = "") => console.log(s);
const step = (n, s) => say("\n\x1b[1m[" + n + "] " + s + "\x1b[0m");
const fail = (s) => { console.error("\n\x1b[31mDURDU: " + s + "\x1b[0m"); process.exit(1); };
const read = (f) => fs.readFileSync(f, "utf8");
const eol = (s) => (s.includes("\r\n") ? "\r\n" : "\n");
const write = (f, s) => fs.writeFileSync(f, s);
const sha256 = (f) => crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex");
const node = (args, cwd = ROOT, env) => run(process.execPath, args, { cwd, env });

/** Komutu çalıştırır; capture verilirse çıktıyı da döndürür. Hata kodunda durur (soft değilse). */
function run(cmd, args, o = {}) {
  // Kabuk (.bat/.cmd) üzerinden çalışırken boşluklu yolları tırnakla
  const q = (a) => (o.shell && /[\s&()^|<>"]/.test(a) ? '"' + a.replace(/"/g, '""') + '"' : a);
  if (o.shell && args.length) { cmd = q(cmd); args = args.map(q); }
  const r = spawnSync(cmd, args, { cwd: o.cwd || ROOT, env: Object.assign({}, process.env, o.env || {}), stdio: o.capture ? "pipe" : "inherit",
    shell: !!o.shell, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, timeout: o.timeout });
  if (o.capture) { if (r.stdout) process.stdout.write(o.quiet ? "" : r.stdout); if (r.stderr) process.stderr.write(o.quiet ? "" : r.stderr); }
  if (r.status !== 0 && !o.soft) fail(cmd + " " + args.join(" ") + " → çıkış kodu " + r.status + (r.error ? " (" + r.error.message + ")" : ""));
  return r;
}
const sh = (line, cwd, o = {}) => run(line, [], Object.assign({ cwd, shell: true }, o));

function syncAndroidNative(mobile) {
  const native = path.join(mobile, "native");
  const main = path.join(mobile, "android", "app", "src", "main");
  const java = path.join(main, "java", "com", "dersasistani", "app");
  fs.mkdirSync(java, { recursive: true });
  for (const file of ["MainActivity.java", "DeviceAi.java", "AiDownloadService.java", "VoiceDownloads.java", "KampusWidget.java"]) {
    fs.copyFileSync(path.join(native, file), path.join(java, file));
  }
  fs.cpSync(path.join(native, "res"), path.join(main, "res"), { recursive: true });
}

async function ask(q) {
  if (YES) { say(q + " evet (--evet)"); return true; }
  if (!process.stdin.isTTY) { say(q + " hayır (soru sorulamıyor)"); return false; }
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const a = (await rl.question(q + " (e/h) ")).trim().toLocaleLowerCase("tr");
  rl.close();
  return a === "e" || a === "evet" || a === "y" || a === "yes";
}

/* ---------------- 0. Denetimler ---------------- */
if (!/^\d+\.\d+\.\d+$/.test(VERSION)) fail("Sürüm ver: npm run release -- --surum 1.73.0");
const [MA, MI, PA] = VERSION.split(".").map(Number);
const VERSION_CODE = MA * 100000 + MI * 100 + PA;
const pkgFile = path.join(ROOT, "package.json");
const current = JSON.parse(read(pkgFile)).version;
const cmp = (a, b) => { const x = a.split(".").map(Number), y = b.split(".").map(Number); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; };
if (!ONLY_SITE && cmp(VERSION, current) < 0) fail("Yeni sürüm (" + VERSION + ") şimdikinden (" + current + ") küçük olamaz.");
if (!fs.existsSync(path.join(SITE, "site.config.js"))) fail("Tanıtım sitesi bulunamadı: " + SITE + " (--site ile ver)");
const liveSite = path.join(ROOT, "site");
if (SITE_DRAFT && (!ONLY_SITE || !opt("site") || (fs.existsSync(liveSite) && fs.realpathSync(SITE) === fs.realpathSync(liveSite)))) {
  fail("--site-taslagi için --sadece-site ve ayrı bir --site klasörü ver.");
}

function changelogNotes() {
  const text = read(path.join(ROOT, "CHANGELOG.md"));
  const m = text.match(new RegExp("^# " + VERSION.replace(/\./g, "\\.") + "\\s*$([\\s\\S]*?)(?=^# |(?![\\s\\S]))", "m"));
  if (!m) fail("CHANGELOG.md'de '# " + VERSION + "' bölümü yok. Önce sürüm notlarını yaz (madde madde, '- ' ile).");
  const notes = m[1].split(/\r?\n/).filter((l) => /^- /.test(l)).map((l) => l.slice(2).trim());
  if (!notes.length) fail("CHANGELOG.md '# " + VERSION + "' bölümünde '- ' ile başlayan madde yok.");
  // Bildirim kartında kısa görünsün: ilk cümle, en çok 160 karakter
  return notes.slice(0, 4).map((n) => { const s = n.split(/(?<=[.:;])\s/)[0].replace(/[:;.]$/, ""); return s.length > 160 ? s.slice(0, 157).replace(/\s+\S*$/, "") + "…" : s; });
}
const NOTES = changelogNotes();

say("KampüsAI " + VERSION + " hazırlanıyor (şimdiki: " + current + ")");
say("  kaynak:   " + ROOT);
say("  site:     " + SITE);
say("  çıktılar: " + RELEASES);
say("  notlar:   " + NOTES.join(" | "));
const checks = { sourceTests: "not run", syntaxAndCompatibility: "not run", windowsPackagedStartup: "not run", apkSignatureV2V3: "not run", apkContentAndVersion: "not run", physicalAndroidDeviceTest: "not performed" };
const built = {};

/** checks.json: her adımdan sonra yazılır; adım adım çalıştırmada (ör. önce Windows, sonra
 *  --atla … ile APK) önceki sonuçlar korunur. withFiles: dosya boyutu ve SHA256 de hesaplanır. */
function saveChecks(withFiles) {
  const f = path.join(RELEASES, "checks.json");
  let prev = {};
  try { prev = JSON.parse(read(f)); } catch (e) { /* ilk adım */ }
  const own = Object.fromEntries(Object.entries(checks).filter(([k, v]) => k !== "androidCertificateSHA256" && v !== "not run"));
  const merged = Object.assign({}, checks, prev.checks || {}, own);
  delete merged.androidCertificateSHA256;
  const names = [EXE, APK, DEB, APPIMAGE].filter((n) => fs.existsSync(path.join(RELEASES, n)));
  write(f, JSON.stringify({
    version: VERSION, androidVersionCode: VERSION_CODE, androidCertificateSHA256: checks.androidCertificateSHA256 || prev.androidCertificateSHA256 || undefined,
    builtAt: new Date().toISOString(), checks: merged,
    files: withFiles ? names.map((n) => ({ name: n, bytes: fs.statSync(path.join(RELEASES, n)).size, sha256: sha256(path.join(RELEASES, n)) })) : prev.files || []
  }, null, 2) + "\n");
}
const pause = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

if (!ONLY_SITE) {
  fs.mkdirSync(RELEASES, { recursive: true });

  /* ---------------- 1. Sürüm numarası ---------------- */
  step(1, "Sürüm numarası " + VERSION + " (Android versionCode " + VERSION_CODE + ")");
  for (const f of [pkgFile, path.join(ROOT, "desktop", "package.json"), path.join(ROOT, "mobile", "package.json")]) {
    const s = read(f), j = JSON.parse(s);
    j.version = VERSION;
    write(f, JSON.stringify(j, null, 2).replace(/\n/g, eol(s)) + eol(s));
  }
  for (const lockFile of [path.join(ROOT, "package-lock.json"), path.join(ROOT, "desktop", "package-lock.json"), path.join(ROOT, "mobile", "package-lock.json")]) {
    if (!fs.existsSync(lockFile)) continue;
    const source = read(lockFile), lock = JSON.parse(source);
    lock.version = VERSION;
    if (lock.packages?.[""]) lock.packages[""].version = VERSION;
    write(lockFile, JSON.stringify(lock, null, 2).replace(/\n/g, eol(source)) + eol(source));
  }
  write(path.join(ROOT, "js", "version.js"), "App.version = " + JSON.stringify(VERSION) + ";\n");
  const gradle = path.join(ROOT, "mobile", "android", "app", "build.gradle");
  if (fs.existsSync(gradle)) {
    const g = read(gradle), old = Number((g.match(/versionCode (\d+)/) || [])[1] || 0);
    if (VERSION_CODE <= old && cmp(VERSION, current) > 0) fail("Android versionCode " + VERSION_CODE + " eskisinden (" + old + ") büyük olmalı.");
    write(gradle, g.replace(/versionCode \d+/, "versionCode " + VERSION_CODE).replace(/versionName "[^"]*"/, 'versionName "' + VERSION + '"'));
  }
  say("package.json, desktop/package.json, js/version.js, build.gradle güncellendi.");

  /* ---------------- 2. Testler ---------------- */
  if (!SKIP.has("testler")) {
    step(2, "Testler");
    const log = [];
    node([path.join("tools", "build-config-check.mjs")], ROOT);
    node([path.join("tools", "service-worker-check.mjs")], ROOT);
    const t1 = sh("npm test", ROOT, { capture: true, soft: true });
    log.push(t1.stdout || "", t1.stderr || "");
    if (t1.status !== 0) { write(path.join(RELEASES, "source-tests.log"), log.join("\n")); fail("npm test başarısız. Günlük: " + path.join(RELEASES, "source-tests.log")); }
    checks.sourceTests = "passed";
    const t2 = sh("npm run lint", ROOT, { capture: true, soft: true });
    log.push(t2.stdout || "", t2.stderr || "");
    if (t2.status !== 0) fail("Sözdizimi/uyumluluk denetimi başarısız.");
    checks.syntaxAndCompatibility = "passed";
    const pw = process.env.NODE_PATH && process.env.NODE_PATH.split(path.delimiter).some((p) => fs.existsSync(path.join(p, "playwright")));
    if (pw) {
      for (const t of ["v173-ui-check", "v175-ui-check", "v176-ui-check", "classroom-ui-check", "all-features-ui-check"]) {
        const r = node([path.join("tools", t + ".mjs")], ROOT);
        if (r.status !== 0) fail(t + " başarısız.");
      }
      checks.uiTests = "passed";
    } else { say("Playwright bulunamadı (NODE_PATH): arayüz testleri atlandı."); checks.uiTests = "skipped"; }
    write(path.join(RELEASES, "source-tests.log"), log.join("\n"));
    saveChecks();
  }

  /* ---------------- 3. Web ---------------- */
  if (!SKIP.has("web")) {
    step(3, "Web sürümü → " + path.join(SITE, "public", "uygulama"));
    node([path.join("tools", "build-web.mjs"), path.join(SITE, "public", "uygulama"), "--version", VERSION]);
    // v1.76: itch.io "HTML" yüklemesi için zip (kökte index.html; itch sınırı: en çok 1000 dosya, 500 MB)
    const webDir = path.join(SITE, "public", "uygulama"), zip = path.join(RELEASES, "KampusAI-Web-" + VERSION + ".zip");
    const entries = fs.readdirSync(webDir);
    const countFiles = (d) => fs.readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? countFiles(path.join(d, e.name)) : 1), 0);
    if (!entries.includes("index.html") || countFiles(webDir) > 1000) fail("itch.io web paketi için kökte index.html ve en çok 1000 dosya gerekir.");
    fs.rmSync(zip, { force: true });
    // Git Bash'in GNU tar'ı "C:" yolunu uzak sunucu sanır; Windows'un kendi tar'ı kullanılır
    run(WIN ? path.join(process.env.SystemRoot || "C:\\Windows", "System32", "tar.exe") : "tar", ["-a", "-c", "-f", zip, "-C", webDir, ...entries]);
    say("itch.io HTML paketi: " + zip + " (" + (fs.statSync(zip).size / 1048576).toFixed(1) + " MB)");
  }

  /* ---------------- 4. Windows ---------------- */
  if (!SKIP.has("windows")) {
    step(4, "Windows kurulumu");
    if (!WIN) fail("Windows paketi Windows'ta derlenir (--atla windows).");
    node([path.join("tools", "build-web.mjs"), path.join("desktop", "app"), "--version", VERSION]);
    const desk = path.join(ROOT, "desktop");
    if (!fs.existsSync(path.join(desk, "node_modules", "electron-builder"))) sh("npm install --no-audit --no-fund", desk);
    const electronPackage = path.join(desk, "node_modules", "electron");
    const installedVersion = path.join(electronPackage, "dist", "version");
    const localElectron = fs.existsSync(installedVersion) && fs.existsSync(path.join(electronPackage, "dist", "electron.exe")) &&
      read(installedVersion).trim() === JSON.parse(read(path.join(electronPackage, "package.json"))).version;
    const builder = "npx electron-builder --win nsis --x64 --publish never" + (localElectron ? " --config.electronDist=node_modules/electron/dist" : "");
    // OneDrive klasöründe antivirüs/eşitleme yeni çıkarılan KampusAI.exe'yi kısa süre kilitleyebilir (EBUSY): bir kez daha dene
    for (let i = 1; ; i++) {
      if (sh(builder, desk, { soft: true }).status === 0) break;
      if (i === 3) fail("electron-builder üç denemede de başarısız.");
      say("electron-builder başarısız (dosya kilidi olabilir); 15 sn sonra yeniden deneniyor (" + (i + 1) + "/3)…");
      pause(15000);
    }
    const exe = path.join(desk, "dist", EXE);
    if (!fs.existsSync(exe)) fail("Kurulum dosyası oluşmadı: " + exe);
    fs.copyFileSync(exe, path.join(RELEASES, EXE));
    built.windows = path.join(RELEASES, EXE);
    // Paketlenmiş uygulamayı aç: ana sayfa, IndexedDB, app:// adresi ve 390/1280 px ekran denetimi (desktop/main.js smokeTest)
    const out = path.join(RELEASES, "smoke-windows.json");
    fs.rmSync(out, { force: true });
    run(path.join(desk, "dist", "win-unpacked", "KampusAI.exe"),
      ["--disable-renderer-backgrounding", "--disable-background-timer-throttling"],
      { env: { DA_SMOKE_OUT: out }, soft: true, timeout: 180000 });
    const smoke = fs.existsSync(out) ? JSON.parse(read(out)) : null;
    if (smoke && smoke.ok && smoke.version === VERSION) { checks.windowsPackagedStartup = "passed"; say("Açılış testi geçti (" + smoke.version + ")."); }
    else if (!smoke) { checks.windowsPackagedStartup = "not performed"; say("Açılış testi sonuç vermedi: KampüsAI açıksa kapatıp yeniden dene."); }
    else fail("Paketlenmiş uygulamanın açılış testi başarısız: " + out);
    // Windows imzası: sertifika verildiyse (WIN_CSC_LINK) veya KAMPUSAI_IMZA_ZORUNLU=1 ise geçerli imza olmadan devam edilmez
    node([path.join("tools", "signature-check.mjs"), built.windows]);
    checks.windowsSignature = readSignature(built.windows).status === "Valid" ? "passed" : "not signed";
    // v1.75: Soru Asistanı'nın OCR motoru app:// altında Web Worker + WebAssembly ile çalışmalı
    if (smoke && smoke.ocr) {
      checks.windowsOfflineOcr = smoke.ocr.ok ? "passed" : "failed";
      say(smoke.ocr.ok ? "Paketlenmiş uygulamada OCR çalıştı (" + smoke.ocr.ms + " ms, \"" + smoke.ocr.text + "\")." : "UYARI: paketlenmiş uygulamada OCR çalışmadı: " + (smoke.ocr.error || smoke.ocr.text));
    }
    saveChecks();
  }

  /* ---------------- 5. Android ---------------- */
  if (!SKIP.has("android")) {
    step(5, "Android APK");
    const KS = process.env.KAMPUSAI_KEYSTORE, PASS = process.env.KAMPUSAI_KEYSTORE_PASS, ALIAS = process.env.KAMPUSAI_KEY_ALIAS || "kampusai";
    if (!KS || !PASS) say("KAMPUSAI_KEYSTORE ve KAMPUSAI_KEYSTORE_PASS verilmedi: APK atlandı (yukarıdaki açıklamaya bak).");
    else if (!fs.existsSync(KS)) fail("İmza anahtarı bulunamadı: " + KS);
    else {
      const mobile = path.join(ROOT, "mobile"), android = path.join(mobile, "android");
      node([path.join("tools", "build-web.mjs"), path.join("mobile", "www"), "--version", VERSION]);
      sh("npx cap sync android", mobile);
      syncAndroidNative(mobile);
      const sdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT || path.join(process.env.LOCALAPPDATA || "", "Android", "Sdk");
      const env = { ANDROID_HOME: sdk };
      const jbr = path.join(process.env.ProgramFiles || "C:\\Program Files", "Android", "Android Studio", "jbr");
      if (!process.env.JAVA_HOME && fs.existsSync(jbr)) env.JAVA_HOME = jbr;
      // Tam yolla: NoDefaultCurrentDirectoryInExePath açıkken cmd bulunduğu klasördeki gradlew.bat'ı aramaz
      sh(WIN ? '"' + path.join(android, "gradlew.bat") + '" assembleRelease --no-daemon' : "./gradlew assembleRelease --no-daemon", android, { env });
      const unsigned = path.join(android, "app", "build", "outputs", "apk", "release", "app-release-unsigned.apk");
      if (!fs.existsSync(unsigned)) fail("İmzasız APK oluşmadı: " + unsigned);
      const btRoot = path.join(sdk, "build-tools");
      const bt = path.join(btRoot, fs.readdirSync(btRoot).sort((a, b) => cmp(a.replace(/[^\d.]/g, ""), b.replace(/[^\d.]/g, ""))).pop());
      const tool = (n) => path.join(bt, n + (WIN ? (n === "apksigner" ? ".bat" : ".exe") : ""));
      const aligned = path.join(RELEASES, "aligned.apk"), apk = path.join(RELEASES, APK);
      run(tool("zipalign"), ["-f", "-p", "4", unsigned, aligned]);
      run(tool("apksigner"), ["sign", "--ks", KS, "--ks-key-alias", ALIAS, "--ks-pass", "env:KAMPUSAI_KEYSTORE_PASS", "--key-pass", "env:KAMPUSAI_KEYSTORE_PASS",
        "--v1-signing-enabled", "true", "--v2-signing-enabled", "true", "--v3-signing-enabled", "true", "--v4-signing-enabled", "false", "--out", apk, aligned], { shell: WIN });
      fs.rmSync(aligned, { force: true });
      const certs = run(tool("apksigner"), ["verify", "--verbose", "--print-certs", apk], { capture: true, quiet: true, shell: WIN }).stdout;
      const cert = ((certs.match(/certificate SHA-256 digest:\s*([0-9a-f]{64})/i) || [])[1] || "").toLowerCase();
      if (!/Verified using v2 scheme \(APK Signature Scheme v2\): true/.test(certs) || !/v3 scheme.*: true/.test(certs)) fail("APK v2/v3 imzası doğrulanamadı.");
      // Önceki sürümün imzası: aynı anahtar değilse eski uygulamanın üzerine kurulmaz
      const prev = fs.readdirSync(path.dirname(RELEASES)).filter((v) => v !== VERSION && /^\d+\.\d+\.\d+$/.test(v)).sort(cmp).reverse()
        .map((v) => { try { return JSON.parse(read(path.join(path.dirname(RELEASES), v, "checks.json"))).androidCertificateSHA256; } catch (e) { return null; } }).find(Boolean);
      if (prev && prev !== cert) { fs.rmSync(apk, { force: true }); fail("APK farklı bir anahtarla imzalandı (" + cert.slice(0, 12) + "… ≠ önceki " + prev.slice(0, 12) + "…). Eski sürümün kullandığı anahtarı ver."); }
      const badge = run(tool("aapt2"), ["dump", "badging", apk], { capture: true, quiet: true }).stdout;
      if (!badge.includes("versionCode='" + VERSION_CODE + "'") || !badge.includes("versionName='" + VERSION + "'")) fail("APK sürüm bilgisi beklenen gibi değil.");
      if (/application-debuggable/.test(badge)) fail("APK debuggable: yayın derlemesi olmalı.");
      checks.apkSignatureV2V3 = "passed"; checks.apkContentAndVersion = "passed";
      checks.androidCertificateSHA256 = cert;
      built.android = apk;
      saveChecks();
      say("İmzalı APK: " + apk + " (imza " + cert.slice(0, 12) + "…" + (prev ? ", önceki sürümle aynı" : "") + ")");
    }
  }

  /* ---------------- 6–7. Çıktılar ---------------- */
  step(6, "Sürüm klasörü ve itch.io'ya yüklenecek dosyalar");
  const files = [[EXE, "Windows"], [APK, "Android"], [DEB, "Pardus"], [APPIMAGE, "Linux"]].filter(([f]) => fs.existsSync(path.join(RELEASES, f)));
  write(path.join(RELEASES, "SHA256SUMS.txt"), files.map(([f]) => sha256(path.join(RELEASES, f)) + "  " + f).join("\n") + "\n");
  saveChecks(true);
  say(files.length ? "itch.io'ya yüklenecek paketler: " + RELEASES : "Bu çalıştırmada kurulum dosyası üretilmedi.");
}

/* ---------------- 8. Site ---------------- */
if (SKIP.has("site")) { say("\nSite adımı atlandı. Sonra: npm run release -- --surum " + VERSION + " --sadece-site"); process.exit(0); }
step(8, "Tanıtım sitesi ve yeni sürüm bildirimi");
const exeFile = path.join(RELEASES, EXE), apkFile = path.join(RELEASES, APK);
const missing = [[exeFile, "Windows"], [apkFile, "Android"]].filter(([f]) => !fs.existsSync(f)).map(([, n]) => n);
if (missing.length) {
  say("Bu sürümün " + missing.join(" ve ") + " paketi yok. Site güncellenirse o kullanıcılar bildirim alır ama eski dosyayı indirir;");
  say("bu yüzden site güncellenmedi. Paketi hazırlayınca: npm run release -- --surum " + VERSION + " --sadece-site");
  process.exit(0);
}
const cfgFile = path.join(SITE, "site.config.js");
const cfg = read(cfgFile);
const linuxEnabled = !!(opt("linux-link") || cfg.match(/^\s*linux:\s*'([^']+)'/m)?.[1]);
const linuxFiles = [["deb", DEB], ["appimage", APPIMAGE]].map(([format, name]) => ({
  platform: "linux", format, name, path: path.join(RELEASES, name)
}));
const sourceNames = { windows: EXE, android: APK, deb: DEB, appimage: APPIMAGE };
if (linuxEnabled && linuxFiles.some((f) => !fs.existsSync(f.path))) {
  fail("Linux bağlantısı açık: aynı sürümün .deb ve .AppImage paketleri olmadan site yayımlanamaz. Debian 12'de tools/build-linux.sh çalıştır.");
}
const oldVersion = (cfg.match(/"version":\s*"(\d+\.\d+\.\d+)"/) || [])[1] || "";
if (oldVersion && cmp(VERSION, oldVersion) < 0) fail("Yayın sürümü mevcut siteden eski olamaz.");
say("Paketleri itch.io KampüsAI projesine yükle; Windows ve Android etiketlerini işaretle, ücretsiz ve herkese açık olarak kaydet.");
say("  Windows: " + exeFile);
say("  Android: " + apkFile);
if (linuxEnabled) linuxFiles.forEach((file) => say("  Linux: " + file.path));
say("Herkese açık sayfadan iki paketi indir. İndirilen yolları --windows-indirilen ve --android-indirilen ile ver.");
say("Siteye itch.io'nun kalıcı proje adresini yaz; süreli indirme adreslerini kullanma.");
const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const app = {
  version: VERSION, date: today, notes: NOTES,
  files: [
    ...[["windows", exeFile], ["android", apkFile]].map(([platform, f]) => ({ platform, name: downloadNames[platform], bytes: fs.statSync(f).size, sha256: sha256(f) })),
    ...(linuxEnabled ? linuxFiles.map((f) => ({ platform: f.platform, format: f.format, name: downloadNames[f.format], bytes: fs.statSync(f.path).size, sha256: sha256(f.path) })) : [])
  ]
};
const nl = eol(cfg);
const block = "// <uygulama-surumu>" + nl + "export const APP = {" + nl +
  '  "version": ' + JSON.stringify(app.version) + "," + nl + '  "date": ' + JSON.stringify(app.date) + "," + nl +
  '  "notes": ' + JSON.stringify(app.notes, null, 2).replace(/\n/g, nl + "  ") + "," + nl +
  '  "files": [' + nl + app.files.map((f) => "    " + JSON.stringify(f).replace(/":/g, '": ').replace(/,"/g, ', "').replace(/^\{/, "{ ").replace(/\}$/, " }")).join("," + nl) + nl + "  ]" + nl +
  "};" + nl + "// </uygulama-surumu>";
if (!/\/\/ <uygulama-surumu>[\s\S]*?\/\/ <\/uygulama-surumu>/.test(cfg)) fail("site.config.js içinde // <uygulama-surumu> bloğu yok.");
let next = cfg.replace(/\/\/ <uygulama-surumu>[\s\S]*?\/\/ <\/uygulama-surumu>/, () => block);
const setLink = (key, url) => { if (url) next = next.replace(new RegExp("(\\n\\s*" + key + ":\\s*)'[^']*'"), (m, p) => p + "'" + url.replace(/'/g, "") + "'"); };
setLink("windows", opt("windows-link")); setLink("android", opt("android-link")); setLink("linux", opt("linux-link"));
const webVersion = read(path.join(SITE, "public", "uygulama", "js", "version.js"));
if (!webVersion.includes(JSON.stringify(VERSION))) fail("Sitedeki web uygulaması " + VERSION + " sürümünde değil.");

async function verifyDownload(file) {
  const link = next.match(new RegExp("^  " + file.platform + ": '([^']*)'", "m"))?.[1];
  const share = new URL(link);
  if (share.protocol === "https:" && /^[a-z0-9-]+\.itch\.io$/.test(share.hostname)) {
    if (share.username || share.password || share.search || !/^\/[a-z0-9-]+\/?$/.test(share.pathname)) {
      throw new Error("itch.io için kalıcı, herkese açık proje adresini ver; gizli veya süreli adres kullanma.");
    }
    const downloadOption = file.platform + (file.format ? "-" + file.format : "") + "-indirilen";
    const downloaded = opt(downloadOption);
    if (!downloaded || !path.isAbsolute(downloaded) || !fs.existsSync(downloaded)) {
      throw new Error(file.platform + " için itch.io'dan indirilen dosyayı --" + downloadOption + " ile ver.");
    }
    const actual = fs.realpathSync(downloaded);
    const release = fs.realpathSync(path.join(RELEASES, sourceNames[file.format || file.platform]));
    if (actual.toLowerCase() === release.toLowerCase()) {
      throw new Error(file.platform + " için yayın paketini değil, itch.io'dan tekrar indirilen kopyayı ver.");
    }
    if (!fs.statSync(actual).isFile() || fs.statSync(actual).size !== file.bytes || sha256(actual) !== file.sha256) {
      throw new Error(file.platform + " için indirilen dosya " + file.name + " paketiyle eşleşmiyor.");
    }
    say("itch.io indirmesi doğrulandı: " + file.name);
    return;
  }
  if (share.protocol !== "https:" || share.hostname !== "drive.google.com") {
    throw new Error(file.platform + " için itch.io proje adresi veya eski Google Drive paylaşım bağlantısı gerekli.");
  }
  const id = share.pathname.match(/^\/file\/d\/([\w-]{10,})(?:\/|$)/)?.[1] || share.searchParams.get("id");
  if (!id || !/^[\w-]{10,}$/.test(id)) throw new Error(file.platform + " Drive dosya kimliği bulunamadı.");
  const url = new URL("https://drive.usercontent.google.com/download");
  url.search = new URLSearchParams({ id, export: "download", confirm: "t" });
  const response = await fetch(url, { signal: AbortSignal.timeout(180_000) });
  if (!response.ok || !response.body || !response.headers.has("content-disposition")) {
    await response.body?.cancel();
    throw new Error(file.platform + " dosyası oturum açmadan indirilemiyor.");
  }
  const length = response.headers.get("content-length");
  if (length && Number(length) !== file.bytes) {
    await response.body.cancel();
    throw new Error(file.platform + " Drive bağlantısı " + file.name + " paketini vermiyor.");
  }
  const hash = crypto.createHash("sha256");
  let bytes = 0;
  for await (const chunk of response.body) {
    bytes += chunk.length;
    if (bytes > file.bytes) throw new Error(file.platform + " dosyasının boyutu beklenenden büyük.");
    hash.update(chunk);
  }
  if (bytes !== file.bytes || hash.digest("hex") !== file.sha256) {
    throw new Error(file.platform + " Drive bağlantısı " + file.name + " paketini vermiyor.");
  }
  say("Drive doğrulandı: " + file.name);
}

if (!SITE_DRAFT) {
  const results = await Promise.allSettled(app.files.map(verifyDownload));
  const errors = results.filter((result) => result.status === "rejected");
  if (errors.length) fail(errors.map((result) => result.reason.message).join(" "));
}
write(cfgFile, next);
say("site.config.js güncellendi (" + oldVersion + " → " + VERSION + ").");
node([path.join("node_modules", "vite", "bin", "vite.js"), "build"], SITE);
const surum = JSON.parse(read(path.join(SITE, "dist", "surum.json")));
if (surum.version !== VERSION || !surum.downloads.windows || !surum.downloads.android) fail("dist/surum.json beklenen gibi değil.");
if (linuxEnabled && !surum.downloads.linux) fail("dist/surum.json Linux indirme bağlantısı eksik.");
say("dist/surum.json: " + surum.version + " · " + surum.notes.length + " not");
if (!SITE_DRAFT && await ask("Siteyi şimdi Cloudflare'e yayınlayayım mı? Yayından sonra açık uygulamalar " + VERSION + " kartını görür.")) {
  node([path.join("node_modules", "wrangler", "bin", "wrangler.js"), "deploy"], SITE);
  const pages = path.join(SITE, "pages");
  if (fs.existsSync(path.join(pages, "wrangler.toml"))) {
    node([path.join(SITE, "node_modules", "wrangler", "bin", "wrangler.js"),
      "pages", "deploy", "../dist", "--branch", "main"], pages);
  }
  say("\nYayında: " + surum.page.replace(/#.*$/, "") + " · bildirim dosyası: " + surum.page.replace(/#.*$/, "") + "surum.json");
} else say("Site çıktısı hazır. Yayın için doğrulanmış indirme dosyalarıyla --sadece-site çalıştır.");
say("\nBitti: KampüsAI " + VERSION);
