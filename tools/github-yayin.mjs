/* Doğrulanmış paketleri GitHub Releases için hazırlar: node tools/github-yayin.mjs 1.99.6
   Ağa bağlanmaz. Çıktı: releases/<sürüm>/github/ (paketler, SHA256SUMS.txt, notlar.md) ve kökteki surum.json. */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { downloadNames } from "./download-names.mjs";
const root = path.resolve(import.meta.dirname, ".."), repo = "https://github.com/OculusMini/KampusAI";
const version = process.argv[2];
if (!/^\d+\.\d+\.\d+$/.test(version || "")) throw new Error("Sürüm ver: node tools/github-yayin.mjs 1.99.6");
const release = path.join(root, "releases", version), out = path.join(release, "github");
const report = JSON.parse(fs.readFileSync(path.join(release, "checks.json"), "utf8"));
const gate = JSON.parse(fs.readFileSync(path.join(release, "classroom-gate.json"), "utf8"));
if (report.version !== version || gate.version !== version || gate.status !== "passed") throw new Error("Doğrulama kapısı geçilmemiş.");
// --linux-surumu 1.99.6: bu sürümde Linux paketi yok; Linux kullanıcıları verilen sürümün sayfasına yönlendirilir
const at = process.argv.indexOf("--linux-surumu"), linuxVersion = at > 0 ? process.argv[at + 1] : version, linux = linuxVersion === version;
if (!/^\d+\.\d+\.\d+$/.test(linuxVersion || "")) throw new Error("--linux-surumu için sürüm ver.");
for (const name of ["windowsPackagedStartup", "apkSignatureV2V3", ...(linux ? ["linuxDebInstallAndStartup", "linuxAppImageStartup"] : [])])
  if (!String(report.checks[name] || "").startsWith("passed")) throw new Error("Eksik doğrulama: " + name);
const packages = [["windows", `KampusAI-Kurulum-${version}.exe`, "windows"], ["android", `KampusAI-${version}.apk`, "android"],
  ...(linux ? [["linux", `KampusAI-${version}-pardus-amd64.deb`, "deb"], ["linux", `KampusAI-${version}-x86_64.AppImage`, "appimage"]] : [])];
fs.mkdirSync(out, { recursive: true });
const files = packages.map(([platform, source, key]) => {
  const expected = report.files.find((f) => f.name === source), bytes = fs.readFileSync(path.join(release, source));
  const sha256 = crypto.createHash("sha256").update(bytes).digest("hex");
  if (!expected || expected.sha256 !== sha256) throw new Error("Paket doğrulanan dosyayla aynı değil: " + source);
  fs.writeFileSync(path.join(out, downloadNames[key]), bytes);
  return { platform, ...(platform === "linux" ? { format: key } : {}), name: downloadNames[key], bytes: bytes.length, sha256 };
});
fs.writeFileSync(path.join(out, "SHA256SUMS.txt"), files.map((f) => f.sha256 + "  " + f.name).join("\n") + "\n");
const text = fs.readFileSync(path.join(root, "CHANGELOG.md"), "utf8").replace(/\r\n/g, "\n");
const section = text.split(/^# /m).find((s) => s.startsWith(version + "\n"));
if (!section) throw new Error("CHANGELOG.md bölümü yok: " + version);
const notes = section.split("\n").filter((l) => l.startsWith("- "));
const link = (name) => repo + "/releases/download/v" + version + "/" + name;
fs.writeFileSync(path.join(root, "surum.json"), JSON.stringify({
  app: "kampusai", version, date: new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10),
  notes: notes.slice(0, 4).map((l) => l.slice(2).split(/(?<=[.:;])\s/)[0].replace(/[:;.]$/, "").slice(0, 160)), files,
  downloads: { windows: link(downloadNames.windows), android: link(downloadNames.android), linux: repo + "/releases/tag/v" + linuxVersion },
  page: repo + "/releases/latest"
}, null, 2) + "\n");
fs.writeFileSync(path.join(out, "notlar.md"), "| Cihaz | Dosya |\n|---|---|\n| Windows | `KampusAI.exe` |\n| Android | `KampusAI.apk` |\n" + (linux ? "| Pardus / Debian | `KampusAI.deb` |\n| Diğer Linux | `KampusAI.AppImage` |\n\n"
    : "| Pardus / Linux | [" + linuxVersion + " sürümü](" + repo + "/releases/tag/v" + linuxVersion + ") |\n\nBu sürüm yalnız Windows ve Android içindir.\n\n") +
  "Kurmadan önce uygulamadan yedek al. Windows dosyası dijital olarak imzalı değil; Windows \"bilinmeyen yayıncı\" uyarısı gösterebilir. Dosyaların SHA-256 değerleri `SHA256SUMS.txt` içindedir.\n\n## Yenilikler\n\n" + notes.join("\n") + "\n");
console.log("Hazır: " + out);
